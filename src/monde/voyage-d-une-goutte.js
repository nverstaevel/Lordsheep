const CYF = ['evap', 'trans', 'pmer', 'psol', 'pruis', 'neige', 'fonte', 'sourd', 'lac', 'riv', 'suint'],
  _cq = new V3(),
  _ch = new V3(),
  _ck = new V3(),
  cyW = new THREE.Color('#ffffff'),
  cyD = new THREE.Color('#7d889e');
const cyHs = p => {
  let m = Math.max(0, Planete.altitude(p));
  for (let k = 0; k < 4; k++) {
    _ck.copy(p);
    if (k < 2) _ck.x += k ? 0.05 : -0.05;
    else _ck.z += k > 2 ? 0.05 : -0.05;
    m += Math.max(0, Planete.altitude(_ck.normalize()));
  }
  return m / 5;
};
/* fait-il assez froid, ici, pour qu'il neige ? */

const cyTe = () => {
  const { f, si } = eauDuMonde.si();
  return si === 0
    ? -0.05 + 0.85 * f
    : si === 1
      ? 0.85 + 0.15 * Math.sin(f * Math.PI)
      : si === 2
        ? 0.8 - 0.75 * f
        : -0.12 - 0.3 * Math.sin(f * Math.PI);
};

function departDeLaGoutte() {
  eauDuMonde.on = 0;
  eauDuMonde.G = null;
  eauDuMonde.al = 0;
  if (!ruisseaux.on || !relief.on) return;
  for (const s of averses) scene.remove(s.g);
  averses.length = 0;
  /* chaque point de la planète sait vers quel ruisseau il s'écoule */
  const rec = ruisseaux.rec0,
    own = new Map();
  ruisseaux.R.forEach((r, i) => r.V && Array.isArray(r.V) && r.V.slice(0, -1).forEach(v => own.set(v, i)));
  const B = (eauDuMonde.bas = new Int16Array(NU).fill(-2));
  for (let u = 0; u < NU; u++) {
    let i = u,
      n = 0;
    const w = [];
    while (B[i] === -2 && n++ < 500) {
      if (own.has(i)) {
        B[i] = own.get(i);
        break;
      }
      w.push(i);
      if (rec[i] === i) {
        B[i] = -1;
        break;
      }
      i = rec[i];
    }
    const b = B[i] === -2 ? -1 : B[i];
    for (const j of w) B[j] = b;
  }
  for (let u = 0; u < NU; u++)
    if (B[u] < 0) {
      const q = Planete.directionDuPoint(u, _ch);
      if (Planete.altitude(q) <= 0) continue;
      let bd = 0.24,
        bi = -1;
      for (const o of ruisseaux.P) {
        if (Math.abs(o.p.x - q.x) >= bd || Math.abs(o.p.y - q.y) >= bd) continue;
        const d = o.p.distanceTo(q);
        if (d < bd && [0.25, 0.5, 0.75].every(k => Planete.altitude(_ck.copy(q).lerp(o.p, k).normalize()) > 0.004)) {
          bd = d;
          bi = ruisseaux.R.indexOf(o.r);
        }
      }
      B[u] = bi;
    }
  eauDuMonde.At = ruisseaux.R.reduce((a, r) => a + r.loc, 0) || 1;
  for (const r of ruisseaux.R) {
    r.path = r.V;
    const a = r.loc / eauDuMonde.At;
    r.g = 22 * a;
    r.sn = r.up.length ? 0 : 30 / ruisseaux.S.length;
    r.V = 6 * a;
    r.hm = Math.max(0, Planete.altitude(r.P[0].p));
    r.k = 1;
    r.mo = undefined;
  }
  for (const l of ruisseaux.L) {
    l.v = cycleDeLEau.lac;
    l.k = 1;
  }
  Object.assign(eauDuMonde, { S0: 65, snP: 6, vap: 45, tours: 0, bT: 0, dt: 0, nk: 1, fx: {}, sh: 0 });
  for (const k of CYF) eauDuMonde.fa[k] = eauDuMonde.fx[k] = 0;
  eauDuMonde.mer = 0;
  eauDuMonde.mer = cycleDeLEau.tot - eauDuMonde.masse().tot;
  eauDuMonde.on = 1;
  const Y = 700,
    y0 = ecosysteme.si + ecosysteme.f;
  for (let i = 0; i < Y; i++) {
    const y = (y0 + (4 * i) / Y) % 4;
    eauDuMonde.sp = { si: Math.floor(y), f: y % 1 };
    eauDuMonde.vivreNuages(1, 1);
    eauDuMonde.vivreEtape(1);
    ruisseaux.vivreUnPas(1);
    if (i % 5 === 4) eauDuMonde.flux(5);
  }
  eauDuMonde.sp = null;
}

/* --- suivre une goutte --- */
const cyT = {
  mer: 'La goutte dérive sur la mer',
  nuit: 'La goutte attend le soleil',
  vapeur: 'La goutte s’envole, légère comme l’air',
  nuage: 'La goutte voyage dans un nuage',
  monte: 'Le nuage grimpe le long de la montagne',
  pluie: 'La goutte tombe !',
  flocon: 'La goutte est devenue flocon',
  neige: 'La goutte dort dans la neige',
  fonte: 'La neige fond, la goutte se réveille',
  sol: 'La goutte s’enfonce dans la terre',
  nappe: 'Sous la terre, la goutte cherche la source',
  racine: 'Une racine a bu la goutte',
  seve: 'La goutte monte dans l’arbre',
  ruis: 'La goutte descend le ruisseau',
  chute: 'La goutte saute la cascade',
  lac: 'La goutte se repose dans le lac',
  gel: 'La goutte est prise dans la glace',
  sublime: 'Au soleil, la glace devient vapeur sans fondre'
};

function cySet(G, st, t, res) {
  G.st = st;
  G.tt = 0;
  if (t) {
    G.t = cyT[t];
    if (confortDeVue.fol && confortDeVue.fol.k === 'goutte') {
      confortDeVue.fol.t = G.t;
      $('czFolT').textContent = G.t;
    }
  }
  if (res) G.res = res;
}
/* où la goutte s'est posée décide de la suite */
function cyLandDrop(G, q, first) {
  const l = Planete.lacEn(q);
  G.p.copy(q);
  const near = Planete.distanceAuRuisseau(q),
    o = _ruO;
  if (l || (near < 0.006 && o)) {
    let x = o;
    if (!x || l) {
      for (const y of ruisseaux.P) if (y.lac === l && l && (!x || y.p.distanceTo(q) < x.p.distanceTo(q))) x = y;
    }
    if (x) {
      cyRide(G, x);
      return;
    }
  }
  if (Planete.altitude(q) <= 0 && !Planete.estGelee(q)) {
    cySet(G, 'mer', 'mer', 'mer');
    if (!first) eauDuMonde.tourner(G);
  } else if ((!first && Planete.estEnneige(q)) || Planete.estGelee(q)) {
    cySet(G, 'neige', 'neige', 'neige');
    G.out = 1;
  } else {
    cySet(G, 'sol', 'sol', 'sol');
    G.out = 1;
    G.way = null;
  }
}
function cyRide(G, o) {
  G.b = ruisseaux.bateau(o.r, Math.min(o.i, o.r.P.length - 2), { lat: 0, sz: 0.001, drop: 1 });
  G.out = 1;
  cySet(G, 'ruis', o.lac ? 'lac' : 'ruis', o.lac ? 'lacs' : 'ruisseaux');
}

function vieDeLaGoutte(dt) {
  mtDegage(dt);
  if (!eauDuMonde.on) return;
  if ((eauDuMonde.dt += dt) > 0.25) {
    eauDuMonde.vivreEtape(eauDuMonde.dt);
    eauDuMonde.ac = (eauDuMonde.ac || 0) + eauDuMonde.dt;
    eauDuMonde.dt = 0;
    if (eauDuMonde.ac > 1) {
      eauDuMonde.flux(eauDuMonde.ac);
      eauDuMonde.ac = 0;
    }
  }
  const G = eauDuMonde.G;
  if (!G) return;
  if (!voyageDeLEau.on && (!confortDeVue.fol || confortDeVue.fol.k !== 'goutte')) {
    if ((G.lost = (G.lost || 0) + dt) > 0.5) {
      if (G.b) G.b.dead = 1;
      if (G.c) G.c.force = 0;
      eauDuMonde.G = null;
    }
    return;
  }
  G.lost = 0;
  G.tt += dt;
  const gr = Planete.rayonDuSol(G.p);
  let y = gr + 0.1;
  if (G.st === 'mer') {
    const day = G.p.dot(directionDuSoleil);
    y = R + 0.1;
    Animal.faireAvancer(G, 0.008, dt);
    if (Planete.altitude(G.p) > -0.006) {
      G.h.negate();
      Animal.faireAvancer(G, 0.02, dt);
    }
    if (day < 0.08 && G.tt > 2 && G.t !== cyT.nuit) (cySet(G, 'mer', 'nuit'), (G.tt = 2.1));
    if ((day > 0.08 && G.tt > 7) || G.tt > 24) {
      cySet(G, 'vapeur', 'vapeur', 'nuages');
      G.out = 1;
      G.c = null;
      confortDeVue.zd = 17;
      Sons.bruit('chime', G.p);
    }
  } else if (G.st === 'vapeur') {
    const k = clamp(G.tt / 6, 0, 1);
    y = gr + 0.2 + cycleDeLEau.alt * k * k * (3 - 2 * k);
    if (!G.c || G.c.dead) {
      G.c = averses.slice().sort((a, b) => b.p.dot(G.p) - a.p.dot(G.p))[0];
      if ((!G.c || Sphere.distance(G.c.p, G.p) > 0.45) && averses.length < cycleDeLEau.n + 3) {
        G.c = makeStorm(G.p, { water: 0 });
        G.c.m = 0;
        eauDuMonde.remplir(G.c, 0.12);
      }
    }
    if (G.c) {
      const d = Sphere.distance(G.c.p, G.p);
      if (d > 0.012) {
        _cq.copy(G.c.p).addScaledVector(G.p, -G.c.p.dot(G.p)).normalize();
        G.p.addScaledVector(_cq, Math.min(d, dt * (0.02 + 0.05 * k))).normalize();
      } else if (k >= 1) {
        cySet(G, 'nuage', 'nuage', 'nuages');
        confortDeVue.zd = 18;
      }
    }
  } else if (G.st === 'nuage') {
    const c = G.c;
    if (!c || c.dead) {
      cySet(G, 'vapeur', 'nuage');
      G.tt = 5;
      G.c = null;
      return;
    }
    G.p.lerp(c.p, Math.min(1, dt * 2)).normalize();
    y = cycleDeLEau.altitude(c) - 0.1;
    if (c.up > 0.05 && G.t !== cyT.monte) {
      const t = G.tt;
      cySet(G, 'nuage', 'monte');
      G.tt = t;
    }
    if (G.tt > 30) {
      eauDuMonde.remplir(c, 0.4);
      c.force = 1;
    }
    if (c.raining && G.tt > 11 && Math.random() < dt * 0.3) {
      c.force = 0;
      let q = null,
        bs = -1;
      for (let i = 0; i < 24; i++) {
        const o = Sphere.decaler(c.p, rnd(0.01, 0.11), rnd(0, TAU), new V3()),
          v =
            (Planete.altitude(o) > 0.004) + (Planete.altitude(o) > 0.004 && eauDuMonde.bas[ruisseaux.caseDe(o)] >= 0) + Math.random() * 0.5;
        if (v > bs) {
          bs = v;
          q = o;
        }
      }
      if (bs < 1 && G.tt < 60) return;
      G.to = q;
      G.y0 = y;
      G.fl = Planete.estEnneige(q);
      G.fr = c.p.clone();
      G.c = null;
      cySet(G, 'tombe', G.fl ? 'flocon' : 'pluie');
      confortDeVue.zd = 14;
    }
  } else if (G.st === 'tombe') {
    const T1 = G.fl ? 5.5 : 1.7,
      k = clamp(G.tt / T1, 0, 1);
    G.p.copy(G.fr).lerp(G.to, k).normalize();
    if (G.fl) G.p.addScaledVector(Sphere.capAuHasard(G.p), 0.0004).normalize();
    const g1 = Math.max(R, Planete.rayonDuSol(G.to));
    y = lerp(G.y0, g1 + 0.06, G.fl ? k : k * k);
    G.y = y;
    if (k >= 1) {
      if (!G.fl) {
        lancerParticule(2, G.to.clone().multiplyScalar(g1 + 0.03), G.to, 0, 0, 1, 0.16, '#fff');
        lancerGerbe(0, G.to, ['#ffffff', '#cfeaff'], 5, 0.4, 1.3, 0.5, 0.04, 3);
        Sons.bruit('drop', G.to);
      }
      cyLandDrop(G, G.to);
    }
  } else if (G.st === 'neige') {
    y = gr + 0.06;
    const hot = eauDuMonde.te - 1.3 * Math.max(0, Planete.altitude(G.p)) > 0.05 && !Planete.estGelee(G.p);
    if ((hot && G.tt > 7) || G.tt > 38) {
      cySet(G, 'fond', 'fonte');
    }
  } else if (G.st === 'fond') {
    y = gr + 0.06;
    if (G.tt > 3) {
      if (Planete.altitude(G.p) <= 0) (cySet(G, 'mer', 'mer', 'mer'), eauDuMonde.tourner(G));
      else {
        cySet(G, 'sol', 'sol', 'sol');
        G.way = null;
      }
    }
  } else if (G.st === 'sol') {
    y = gr + 0.03;
    if (!G.way) {
      if (G.tt < 3) return;
      let t = null;
      if (Math.random() < 0.5 && eauDuMonde.te > 0.1) t = Sphere.plusProche(arbres, G.p, 0.2, t => !t.dead && t.amt >= 1.5);
      if (t) {
        G.tree = t;
        G.way = [t.p];
        G.t = cyT.nappe;
      } else {
        let i = ruisseaux.caseDe(G.p),
          n = 0;
        const W = [];
        while (n++ < 60) {
          if (ruisseaux.net.has(i)) {
            W.push(Planete.directionDuPoint(i, new V3()));
            break;
          }
          if (ruisseaux.rec0[i] === i) {
            const rb = ruisseaux.R[eauDuMonde.bas[ruisseaux.caseDe(G.p)]];
            if (rb) {
              W.length = 0;
              const o = rb.P.reduce((a, b) => (b.p.distanceTo(G.p) < a.p.distanceTo(G.p) ? b : a));
              W.push(o.p);
            } else W.push(Planete.directionDuPoint(i, new V3()));
            break;
          }
          W.push(Planete.directionDuPoint(i, new V3()));
          i = ruisseaux.rec0[i];
        }
        G.way = W;
      }
      cySet(G, 'nappe', 'nappe', 'sol');
      voyageDeLEau.entre(G);
    }
  } else if (voyageDeLEau.descend(G)) {
    y = gr + 0.03;
    G.tt = 0;
  } else if (G.st === 'nappe') {
    y = gr + 0.03;
    const w = G.way[0];
    if (!w) {
      if (G.tree) {
        cySet(G, 'seve', 'racine', 'sol');
      } else if (Planete.altitude(G.p) <= 0.004) {
        cySet(G, 'mer', 'mer', 'mer');
        eauDuMonde.tourner(G);
      } else {
        Planete.distanceAuRuisseau(G.p);
        if (_ruO) cyRide(G, _ruO);
        else {
          const o = ruisseaux.P.reduce((a, b) => (b.p.distanceTo(G.p) < a.p.distanceTo(G.p) ? b : a));
          G.way = [o.p];
        }
      }
    } else {
      const d = Sphere.distance(w, G.p),
        v = Math.max(0.014, (d + G.way.length * 0.03) / 14);
      if (d < v * dt * 1.5) G.way.shift();
      else {
        _cq.copy(w).addScaledVector(G.p, -w.dot(G.p)).normalize();
        G.h.lerp(_cq, Math.min(1, dt * 6)).normalize();
        G.p.addScaledVector(_cq, v * dt).normalize();
      }
      if (!G.tree && Planete.distanceAuRuisseau(G.p) < 0.002 && _ruO) cyRide(G, _ruO);
    }
  } else if (G.st === 'seve') {
    const t = G.tree;
    G.p.lerp(t.p, Math.min(1, dt * 3)).normalize();
    const k = clamp((G.tt - 1.5) / 5, 0, 1);
    y = Planete.rayonDuSol(t.p) + 0.05 + Dessin.cime(t) * k;
    if (k > 0.1 && G.t !== cyT.seve) {
      const q = G.tt;
      cySet(G, 'seve', 'seve');
      G.tt = q;
    }
    if (G.tt > 8 || t.dead) {
      G.tree = null;
      contemplation.evenement('seve', G.p);
      Carnet.remarquer('seve', G.p);
      cySet(G, 'vapeur', 'vapeur', 'nuages');
      G.c = null;
      confortDeVue.zd = 17;
    }
  } else if (G.st === 'ruis') {
    const b = G.b;
    if (!b || (b.dead && !b.sea)) {
      cySet(G, 'mer', 'mer', 'mer');
      return;
    }
    G.p.copy(b.p);
    G.h.copy(b.h);
    const l = b.o && b.o.lac;
    y = l ? R * (1 + l.lv) + 0.12 : gr + 0.12;
    if (b.sea) {
      b.dead = 1;
      G.b = null;
      cySet(G, 'mer', 'mer', 'mer');
      eauDuMonde.tourner(G);
      return;
    }
    if (ruisseaux.ice > 0.8) {
      if ((G.gl = (G.gl || 0) + dt) > 16) {
        G.gl = 0;
        b.dead = 1;
        G.b = null;
        cySet(G, 'vapeur', 'sublime', 'nuages');
        G.c = null;
        confortDeVue.zd = 17;
        return;
      }
    } else G.gl = 0;
    const t = ruisseaux.ice > 0.8 ? 'gel' : l ? 'lac' : b.o && b.o.s > 0.9 ? 'chute' : 'ruis';
    if (G.t !== cyT[t]) {
      const q = G.tt;
      cySet(G, 'ruis', t, l ? 'lacs' : 'ruisseaux');
      G.tt = q;
    }
  }
  G.ty = y;
}
/* une bête coincée dans un replat entouré de pentes : elle rejoint, à pas lents, le terrain facile le plus proche */
let _dgT = 0;
function mtDegage(dt) {
  if (!relief.on) return;
  const tick = (_dgT += dt) > 1,
    D = tick ? _dgT : 0;
  if (tick) _dgT = 0;
  for (const L of [betes.flock, contemplation.walkers, betesDesPays.boars])
    for (const e of L) {
      if (e.kind === 'peng') continue;
      if (e.dg) {
        const d = Sphere.distance(e.dg, e.p);
        if (d < 0.008 || (e.dgN += dt) > 14 || e.st === 'flee') {
          e.dg = null;
          e.dgP = null;
          e.tg = null;
          continue;
        }
        _cq.copy(e.dg).addScaledVector(e.p, -e.dg.dot(e.p)).normalize();
        e.p.addScaledVector(_cq, Math.min(d, 0.012 * dt)).normalize();
        if (e.head)
          e.head
            .lerp(_cq, Math.min(1, dt * 4))
            .addScaledVector(e.p, -e.p.dot(e.head))
            .normalize();
        e.moving = 1;
        continue;
      }
      if (!tick) continue;
      if (!e.dgP || e.st !== 'walk' || e.p.dot(e.dgP) < Math.cos(0.004)) {
        e.dgP = (e.dgP || new V3()).copy(e.p);
        e.dgN = 0;
        continue;
      }
      if ((e.dgN += D) < 10) continue;
      e.dgN = 0;
      const ok = L === betes.flock ? convientAuPaturage : e.ok || convientAuPaturage;
      let b = null,
        bd = 9;
      for (let i = 0; i < 70; i++) {
        const q = Sphere.autourDe(e.p, 0.14, q => ok(q) && Planete.pente(q) < 0.55 && !Planete.estMouille(q, 0.004), 1);
        if (!q) continue;
        const d = Sphere.distance(q, e.p);
        if (d > 0.025 && d < bd && Planete.altitude(_ck.copy(q).lerp(e.p, 0.5).normalize()) > 0.003) {
          bd = d;
          b = q;
        }
      }
      if (b) e.dg = b;
    }
}

/* --- rendu --- */
const cyM = (() => {
    const g = new THREE.Group(),
      geo = Forme.assembler([
        [Forme.sphere(0.1, 14, 10), '#ffffff', Forme.placeSimple(0, 0, 0)],
        [Forme.cone(0.088, 0.17, 14), '#ffffff', Forme.placeSimple(0, 0.115, 0)],
        [Forme.sphere(0.026, 8, 6), '#ffffff', Forme.placeSimple(0.035, 0.03, 0.085)]
      ]),
      m = new THREE.Mesh(geo, Forme.matiereBD({ color: '#3fb2f2', emissive: '#1c5f94' })),
      h = new THREE.Mesh(geo, Forme.matiereDuContour(0.016)),
      z = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          color: '#1f9bff',
          transparent: true,
          opacity: 0.62,
          depthWrite: false,
          depthFunc: THREE.GreaterDepth
        })
      );
    z.renderOrder = 998;
    z.scale.setScalar(1.12);
    /* devinée à travers ce qui la cache */ g.add(m, h, z);
    g.visible = false;
    scene.add(g);
    return g;
  })(),
  cyGl = glowSprite('#a8e2ff');

/* --- le schéma vivant : six réservoirs, et l'eau qui passe de l'un à l'autre --- */
const CYN = {
  nuages: [124, 10, 84, 38, 'Nuages', 130],
  neige: [246, 44, 80, 38, 'Neige', 90],
  lacs: [152, 82, 66, 34, 'Lacs', 26],
  sol: [246, 126, 80, 38, 'Sol', 170],
  ruisseaux: [136, 150, 84, 34, 'Ruisseaux', 24],
  mer: [14, 126, 92, 50, 'Mer', 1000]
};
const CYA = [
  ['evap', 'mer', 'nuages', 52, 126, 60, 60, 124, 32],
  ['pmer', 'nuages', 'mer', 134, 48, 122, 96, 92, 126],
  ['neige', 'nuages', 'neige', 208, 22, 246, 20, 272, 44],
  ['psol', 'nuages', 'sol', 200, 48, 232, 92, 254, 126],
  ['fonte', 'neige', 'sol', 306, 82, 316, 104, 306, 126],
  ['sourd', 'sol', 'ruisseaux', 246, 156, 234, 166, 220, 168],
  ['lac', 'ruisseaux', 'lacs', 182, 150, 188, 134, 185, 116],
  ['riv', 'ruisseaux', 'mer', 136, 170, 122, 172, 106, 162],
  ['trans', 'sol', 'nuages', 326, 140, 338, 4, 208, 14]
];
function cyDraw(now) {
  const cv = $('cycC'),
    dpr = Math.min(2, devicePixelRatio || 1),
    W = cv.clientWidth,
    k = W / 340;
  if (!W) return;
  if (cv.width !== Math.round(W * dpr)) {
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(226 * k * dpr);
  }
  const x = cv.getContext('2d');
  x.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
  x.clearRect(0, 0, 340, 226);
  const m = eauDuMonde.masse(),
    G = eauDuMonde.G;
  x.lineCap = 'round';
  for (const [f, , , ax, ay, bx, by, cx, cy] of CYA) {
    const v = eauDuMonde.fx[f] || 0,
      w = clamp(Math.sqrt(v) * 5.2, 0, 6.5);
    x.beginPath();
    x.moveTo(ax, ay);
    x.quadraticCurveTo(bx, by, cx, cy);
    x.strokeStyle = '#d7e3ec';
    x.lineWidth = 1.2;
    x.setLineDash([]);
    x.stroke();
    if (w < 0.35) continue;
    x.strokeStyle = '#2b7fc0';
    x.lineWidth = Math.max(1, w);
    x.setLineDash([0.1, 7 + w]);
    x.lineDashOffset = -(now * 22) % (7.1 + w);
    x.stroke();
    x.setLineDash([]);
    const an = Math.atan2(cy - by, cx - bx),
      z = 4.5 + w * 0.5;
    x.fillStyle = '#2b7fc0';
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx - z * Math.cos(an - 0.5), cy - z * Math.sin(an - 0.5));
    x.lineTo(cx - z * Math.cos(an + 0.5), cy - z * Math.sin(an + 0.5));
    x.fill();
  }
  for (const n in CYN) {
    const [a, b, w, h, t, mx] = CYN[n],
      on = G && G.res === n,
      r = 11,
      q = new Path2D();
    q.moveTo(a + r, b);
    q.arcTo(a + w, b, a + w, b + h, r);
    q.arcTo(a + w, b + h, a, b + h, r);
    q.arcTo(a, b + h, a, b, r);
    q.arcTo(a, b, a + w, b, r);
    q.closePath();
    x.fillStyle = '#ffffff';
    x.fill(q);
    x.save();
    x.clip(q);
    const lv = clamp(m[n] / mx, 0.03, 1) * h;
    x.fillStyle = '#a9d5f2';
    x.beginPath();
    x.moveTo(a, b + h);
    for (let i = 0; i <= 12; i++) x.lineTo(a + (w * i) / 12, b + h - lv + 1.2 * Math.sin(now * 2 + i * 0.9 + a));
    x.lineTo(a + w, b + h);
    x.fill();
    x.restore();
    x.strokeStyle = on ? '#0f4f86' : '#6f8ea6';
    x.lineWidth = on ? 3 : 1.3;
    x.stroke(q);
    x.fillStyle = '#1e2f3e';
    x.textAlign = 'center';
    x.font = '600 12.5px Comic Neue,sans-serif';
    x.fillText(t, a + w / 2, b + h / 2 - 1);
    x.font = '11px Comic Neue,sans-serif';
    x.fillText(((m[n] / m.tot) * 100).toFixed(1).replace('.', ',') + ' %', a + w / 2, b + h / 2 + 12);
    if (on) {
      const px = a + w - 4,
        py = b + 2 + Math.sin(now * 3);
      x.fillStyle = '#1b86d6';
      x.beginPath();
      x.arc(px, py, 5, 0, TAU);
      x.moveTo(px - 4.4, py - 2.4);
      x.lineTo(px, py - 10);
      x.lineTo(px + 4.4, py - 2.4);
      x.fill();
      x.strokeStyle = '#fff';
      x.lineWidth = 1;
      x.stroke();
    }
  }
  x.fillStyle = '#3c5062';
  x.textAlign = 'center';
  x.font = 'italic 12px Fraunces,Georgia, serif';
  x.fillText(
    eauDuMonde.tours
      ? `La même eau, toujours · ${eauDuMonde.tours} grand${eauDuMonde.tours > 1 ? 's' : ''} tour${eauDuMonde.tours > 1 ? 's' : ''}`
      : 'La même eau, toujours : rien ne se perd',
    170,
    212
  );
}
