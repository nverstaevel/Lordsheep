const BOC = '#4b3a2f',
  BOD = '#2f241d';

const WPG = '#6f9e3c';
const z3WpGeo = Forme.assembler([
  [Forme.sphere(0.04, 8, 6), WPG, Forme.place(0, 0, 0, 0.85, 1.3, 0.85)],
  [Forme.sphere(0.03, 8, 6), '#e9e2a0', Forme.place(0, -0.005, 0.02, 0.8, 1.1, 0.6)],
  [Forme.sphere(0.028, 8, 6), WPG, Forme.place(0, 0.055, 0.01)],
  [Forme.sphere(0.02, 6, 5), '#d8302a', Forme.place(0, 0.074, 0.003, 1, 0.7, 1.25)],
  [Forme.boite(0.034, 0.012, 0.012), '#222222', Forme.place(0, 0.052, 0.026)],
  [Forme.cone(0.008, 0.045, 4), '#6a6a6a', Forme.place(0, 0.053, 0.056, 1, 1, 1, Math.PI / 2)],
  ...Forme.yeux(0.016, 0.061, 0.03, 0.005),
  [Forme.boite(0.025, 0.07, 0.008), '#3f5a22', Forme.place(0, -0.065, -0.022, 1, 1, 1, 0.25)]
]);

const OTC = '#5b3f2b';
const z3OtterGeo = Forme.assembler([
  [Forme.sphere(0.05, 10, 8), OTC, Forme.place(0, 0.03, 0, 0.85, 0.7, 2.2)],
  [Forme.sphere(0.036, 8, 6), OTC, Forme.place(0, 0.05, 0.11, 1, 0.9, 1.1)],
  [Forme.sphere(0.026, 8, 6), '#c9a77f', Forme.place(0, 0.04, 0.137, 1, 0.8, 1)],
  [Forme.sphere(0.007, 5, 4), '#111111', Forme.place(0, 0.05, 0.162)],
  ...Forme.yeux(0.018, 0.066, 0.132, 0.006),
  [Forme.sphere(0.01, 5, 4), OTC, Forme.place(0.026, 0.08, 0.1)],
  [Forme.sphere(0.01, 5, 4), OTC, Forme.place(-0.026, 0.08, 0.1)],
  [Forme.cone(0.024, 0.17, 6), OTC, Forme.place(0, 0.025, -0.18, 1, 0.7, 1, -Math.PI / 2)],
  [Forme.sphere(0.012, 5, 4), '#3f2b1d', Forme.place(0.035, 0.0, 0.07)],
  [Forme.sphere(0.012, 5, 4), '#3f2b1d', Forme.place(-0.035, 0.0, 0.07)],
  [Forme.sphere(0.03, 8, 6), '#c9a77f', Forme.place(0, 0.005, 0.04, 0.9, 0.5, 1.6)]
]);
const LZC = '#a9a24a',
  LZD = '#6d6a2c';
const z3LizGeo = Forme.assembler([
  [Forme.sphere(0.02, 8, 6), LZC, Forme.place(0, 0.012, 0, 0.9, 0.5, 2.2)],
  [Forme.sphere(0.014, 6, 5), LZC, Forme.place(0, 0.016, 0.05, 1, 0.7, 1.4)],
  ...Forme.yeux(0.009, 0.022, 0.058, 0.0035),
  [Forme.cone(0.009, 0.09, 5), LZC, Forme.place(0, 0.01, -0.08, 1, 1, 0.5, -Math.PI / 2)],
  [Forme.boite(0.04, 0.005, 0.006), LZD, Forme.place(0, 0.005, 0.026)],
  [Forme.boite(0.04, 0.005, 0.006), LZD, Forme.place(0, 0.005, -0.024)],
  [Forme.sphere(0.006, 4, 3), LZD, Forme.place(0.008, 0.021, 0.01)],
  [Forme.sphere(0.006, 4, 3), LZD, Forme.place(-0.006, 0.021, -0.012)]
]);
const z3Sow = Forme.enNombreAvecContour(betesDesPays.formeDeSanglier(BOC, BOD), 2, 0.02),
  z3Piglet = Forme.enNombreAvecContour(betesDesPays.formeDeSanglier('#9a7552', '#6e5038', 1), 8, 0.016),
  z3Wp = Forme.enNombreAvecContour(z3WpGeo, 3, 0.01),
  z3WpL = Forme.enNombreAvecContour(betesDesPays.modeleAileDePic(1), 3, 0),
  z3WpR = Forme.enNombreAvecContour(betesDesPays.modeleAileDePic(-1), 3, 0);
const z3Otter = Forme.enNombreAvecContour(z3OtterGeo, 3, 0.012),
  z3Liz = Forme.enNombreAvecContour(z3LizGeo, 4, 0.008);
/* une nappe d'eau n'est jamais ronde : son bord ondule */
const bordOndule = (r, y) => {
  const bord = a => r * (1 + 0.13 * Math.sin(2 * a + 0.6) + 0.09 * Math.sin(3 * a + 2.1) + 0.04 * Math.sin(5 * a)),
    N = 22,
    pos = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU,
      b = ((i + 1) / N) * TAU;
    pos.push(0, y, 0, Math.sin(a) * bord(a), y, Math.cos(a) * bord(a), Math.sin(b) * bord(b), y, Math.cos(b) * bord(b));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
};
const z3Print = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.cylindre(0.02, 0.02, 0.004, 7), '#ffffff', Forme.place(0, 0, 0, 1, 1, 1.4)]]),
    160,
    0
  ),
  z3Pud = Forme.enNombreAvecContour(
    /* un bord de terre mouillée, l'eau, et deux reflets du ciel */
    Forme.assembler([
      [bordOndule(0.108, 0), '#7d7a48', Forme.place(0, 0, 0)],
      [bordOndule(0.094, 0.0015), '#79b6d3', Forme.place(0, 0, 0)],
      [bordOndule(0.04, 0.003), '#a9d6e8', Forme.place(-0.03, 0, -0.022, 1.25, 1, 0.6)],
      [bordOndule(0.017, 0.003), '#e4f4fa', Forme.place(0.034, 0, 0.034, 1.7, 1, 0.5)]
    ]),
    14,
    0
  );
const z3Dig = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.05, 0.06, 0.008, 9), '#ffffff', Forme.place(0, 0, 0, 1, 1, 1.3)],
    [Forme.sphere(0.02, 5, 4), '#ffffff', Forme.place(0.035, 0.004, 0.03)],
    [Forme.sphere(0.016, 5, 4), '#ffffff', Forme.place(-0.03, 0.004, -0.035)]
  ]),
  24,
  0
);
const okOt = q => {
  const h = Planete.altitude(q);
  return h < -0.004 && h > -0.04 && !Planete.estPolaire(q);
};

/* le tronc d'un arbre : échelle et rayon à une hauteur donnée (pour s'y accrocher) */

/* --- boire, s'abriter, chercher l'ombre --- */

/* --- sangliers --- */
function z3Boars(dt) {
  for (const S of betesDesPays.boars) {
    /* à l'ombre par grande chaleur, la laie a sa propre vie ; ses petits la suivent quand même (ils restaient plantés là) */
    const ombre = S.et && grandEte.bete(S, S.et, dt),
      kids = betesDesPays.kids.filter(k => k.mom === S),
      night = Horloge.faitNuit(S.p);
    const fox = betes.foxes.find(f => f.st !== 'sleep' && kids.some(k => k.p.dot(f.p) > Math.cos(0.04)));
    S.cc = Math.max(0, (S.cc || 0) - dt);
    if (!ombre && fox && S.st !== 'charge' && !(S.cc > 0)) {
      S.cc = 90;
      S.st = 'charge';
      S.t = 2.5;
      S.fox = fox;
      Sons.bruit('grunt', S.p);
      contemplation.evenement('charge', S.p);
      Carnet.remarquer('charge', S.p);
    }
    if (ombre) {
      /* rien de plus */
    } else if (S.st === 'charge') {
      Animal.marcherVers(S, S.fox.p, 0.03, dt, Planete.convientALaCourse);
      if (S.fox.st !== 'pounce') {
        S.fox.st = 'walk';
        S.fox.tg = betes.fuirLoinDe(S.fox, S, 0.15);
        S.fox.cd = 30;
      }
      if ((S.t -= dt) <= 0) {
        S.st = 'forage';
        S.t = 2;
      }
    } else if (night) {
      S.st = 'sleep';
      S.moving = 0;
    } else if (S.st === 'wallow') {
      S.moving = 0;
      if (Math.random() < dt * 1.5) lancerGerbe(0, S.p, ['#7a5a3a', '#bfe6ff'], 2, 0.3, 0.8, 0.6, 0.04, 3);
      if ((S.t -= dt) <= 0) {
        S.st = 'forage';
        S.t = 2;
      }
    } else if (S.st === 'toPud') {
      if (!S.pud || S.pud.t > S.pud.life) S.st = 'forage';
      else if (Animal.marcherVers(S, S.pud.p, 0.009, dt, Planete.convientALaMarche) || S.done) {
        S.done = false;
        S.st = 'wallow';
        S.t = rnd(9, 14);
        Sons.bruit('splash', S.p);
        contemplation.evenement('wallow', S.p);
        Carnet.remarquer('wallow', S.p);
      }
    } else if (S.st === 'root') {
      S.moving = 0;
      if ((S.t -= dt) <= 0) {
        S.st = 'forage';
        S.t = 0;
      }
    } else {
      if (S.st === 'sleep') S.st = 'forage';
      if (!S.tg) {
        const acorn = ecosysteme.si === 2 && Math.random() < 0.6 && Sphere.plusProche(arbres, S.home, 0.12, t => t.amt >= 1.5);
        S.tg = acorn
          ? Sphere.decaler(acorn.p, 0.007, rnd(0, TAU), new V3())
          : Sphere.autourDe(S.home, 0.1, Planete.convientAuxCerfs, 15) || S.home.clone();
      }
      if (Animal.marcherVers(S, S.tg, 0.0065, dt, Planete.convientAuxCerfs) || S.done) {
        S.done = false;
        S.tg = null;
        S.st = 'root';
        S.t = rnd(5, 9);
        Sons.bruit('grunt', S.p);
        const dp = S.p.clone().addScaledVector(S.head, 0.008).normalize();
        betesDesPays.digs.push({ p: dp, h: S.head.clone(), t: 0, life: 160 });
        if (betesDesPays.digs.length > 24) betesDesPays.digs.shift();
      }
      const pd =
        Math.random() < dt * 0.14 &&
        Sphere.plusProcheParmi(
          betesDesPays.puds.filter(p => p.t < p.life * 0.7),
          S.p,
          0.4
        );
      if (pd) {
        S.st = 'toPud';
        S.pud = pd;
      }
      /* pas de flaque : elle creuse sa souille */
      else if (ecosysteme.si !== 3 && Math.random() < dt / 200) {
        const q = Sphere.autourDe(
          S.p,
          0.05,
          q => {
            const h = Planete.altitude(q);
            return (
              h > NIVEAU_DES_TERRES + 0.004 && h < 0.1 && Planete.convientAuxCerfs(q) && !arbres.some(t => t.p.dot(q) > Math.cos(0.022))
            );
          },
          12
        );
        if (q) {
          const p = { p: q, t: 0, life: 170, s: 0.9 };
          betesDesPays.puds.push(p);
          S.st = 'toPud';
          S.pud = p;
        }
      }
    }
    for (const k of kids) {
      const lead = k.i ? kids[k.i - 1] : S;
      k.hop = Math.max(0, (k.hop || 0) - dt);
      if (S.st === 'sleep') {
        const sp = Sphere.decaler(S.p, 0.008, k.i * 1.6, _zb);
        if (k.p.dot(sp) < Math.cos(0.004)) Animal.marcherVers(k, sp.clone(), 0.008, dt, () => true);
        else {
          k.moving = 0;
          k.st = 'sleep';
        }
        continue;
      }
      if (S.st === 'wallow' || S.st === 'root') {
        if (k.p.dot(S.p) > Math.cos(0.025)) {
          k.moving = 0;
          k.st = S.st === 'root' ? 'root' : 'play';
          if (Math.random() < dt * 0.3) k.hop = 1;
          continue;
        }
      }
      if (k.p.dot(lead.p) < Math.cos(k.i ? 0.034 : 0.05)) {
        k.st = 'walk';
        Animal.marcherVers(k, lead.p, S.st === 'charge' ? 0.02 : 0.009, dt, () => true);
      } else {
        k.moving = 0;
        k.st = 'idle';
        if (Math.random() < dt * 0.08) k.hop = 1;
      }
    }
  }
}
/* --- pic vert, loutres, lézards --- */
function z3Wps(dt) {
  for (const w of betesDesPays.wps) {
    const t = w.tree;
    if (!t) continue;
    if (w.cueillirDesFourmis(dt)) continue;
    if (w.st === 'fly') {
      w.k += dt / w.dur;
      const k = Math.min(1, w.k);
      w.p.copy(w.from.p).lerp(t.p, k).normalize();
      Animal.orienter(w, t.p, 1);
      if (k >= 1) {
        w.st = 'peck';
        w.t = rnd(18, 35);
      }
      continue;
    }
    w.p.copy(t.p);
    if (Horloge.faitNuit(t.p)) {
      w.drum = 0;
      continue;
    }
    if (w.drum > 0) {
      w.drum -= dt;
      if (Math.random() < dt * 4) lancerGerbe(0, t.p, ['#c8a070', '#8a6232'], 1, 0.2, 0.5, 0.6, 0.03, 2);
    } else if ((w.dT -= dt) <= 0) {
      w.dT = rnd(3, 7);
      w.drum = rnd(0.9, 1.5);
      Sons.bruit('drum', t.p);
      if (Math.random() < 0.3) {
        contemplation.evenement('drum', t.p);
        Carnet.remarquer('drum', t.p);
      }
    }
    if ((w.t -= dt) <= 0 || t.amt < 1) {
      /* le bois mort est plein de larves : le pic préfère les vieux arbres */
      const bon = x => x !== t && x.vx > 0.4 && x.amt >= 1.5 && x.p.dot(t.p) < Math.cos(0.03),
        n =
          (Math.random() < 0.6 && Sphere.plusProche(arbres, t.p, 0.2, bon)) ||
          Sphere.plusProche(arbres, t.p, 0.16, x => x !== t && x.amt >= 1.5 && x.p.dot(t.p) < Math.cos(0.03));
      if (n) {
        w.from = t;
        w.tree = n;
        w.st = 'fly';
        w.k = 0;
        w.dur = Math.acos(clamp(t.p.dot(n.p), -1, 1)) / 0.05 + 1;
        w.ang = rnd(0, TAU);
      } else w.t = 10;
    }
  }
}
function z3Otters(dt) {
  for (const o of betesDesPays.otters) {
    const ice = Planete.estGelee(o.p),
      night = Horloge.faitNuit(o.p);
    if (o.st === 'bank') {
      o.k += dt / 2.2;
      o.p.copy(o.from).lerp(o.bank, Math.min(1, o.k)).normalize();
      Animal.orienter(o, o.bank, 1);
      if (o.k >= 1) {
        o.st = 'slide';
        o.k = 0;
        o.from = o.bank;
      }
      continue;
    }
    if (o.st === 'slide') {
      o.k += dt / 0.9;
      o.p.copy(o.from).lerp(o.to, Math.min(1, o.k)).normalize();
      Animal.orienter(o, o.to, 1);
      if (o.k >= 1) {
        lancerGerbe(0, o.p, ['#ffffff', '#bfe6ff'], 8, 0.35, 1.6, 0.7, 0.05, 3);
        lancerParticule(2, o.p.clone().multiplyScalar(R + 0.01), o.p, 0, 0, 1.3, 0.16, '#fff');
        Sons.bruit('splash', o.p);
        if (o.rep-- > 0) {
          o.st = 'bank';
          o.k = 0;
          o.from = o.p.clone();
        } else {
          o.st = 'swim';
          o.t = rnd(5, 9);
        }
      }
      continue;
    }
    if (o.st === 'dive') {
      if ((o.t -= dt) <= 0) {
        const fish = Math.random() < 0.5 && !modeEnfants.on;
        lancerParticule(2, o.p.clone().multiplyScalar(R + 0.01), o.p, 0, 0, 1, 0.12, '#fff');
        o.st = fish ? 'float' : 'swim';
        o.t = fish ? rnd(8, 12) : rnd(4, 8);
        o.fish = fish;
        if (fish) {
          contemplation.evenement('otter', o.p);
          Carnet.remarquer('otter', o.p);
        }
      } else Animal.faireAvancer(o, 0.01, dt);
      continue;
    }
    if (o.st === 'float') {
      o.p.addScaledVector(Sphere.capAuHasard(o.p), dt * 0.0006).normalize();
      if ((o.t -= dt) <= 0 && !night) {
        o.st = 'swim';
        o.t = rnd(4, 8);
        o.fish = 0;
      }
      continue;
    }
    if (night && !ice) {
      o.st = 'float';
      o.t = 5;
      o.fish = 0;
      const mate = betesDesPays.otters.find(x => x !== o);
      if (mate && mate.p.dot(o.p) < Math.cos(0.006)) Animal.marcherVers(o, mate.p, 0.004, dt, () => true);
      continue;
    }
    const ahead = _zt.copy(o.p).addScaledVector(o.h, 0.03).normalize();
    if (!okOt(ahead) || ahead.dot(o.home) < Math.cos(0.12)) Animal.faireTourner(o, dt * 2.2);
    else Animal.faireTourner(o, Math.sin(T * 0.9 + o.ph) * dt * 0.7);
    Animal.faireAvancer(o, ice ? 0.02 : 0.012, dt);
    if (!ice && Math.random() < dt * 1.2) lancerParticule(2, o.p.clone().multiplyScalar(R + 0.01), o.p, 0, 0, 0.9, 0.07, '#fff');
    if ((o.t -= dt) <= 0) {
      const x = Math.random();
      if (ice) {
        o.t = rnd(3, 6);
        contemplation.evenement('slide', o.p);
        Carnet.remarquer('slide', o.p);
      } else if (x < 0.3) {
        const b = Sphere.chercherLieu(
          q => {
            const h = Planete.altitude(q);
            return h > 0.004 && h < 0.03 && !Planete.estDesert(q);
          },
          300,
          o.p,
          0.04
        );
        if (b) {
          o.st = 'bank';
          o.bank = b;
          o.from = o.p.clone();
          o.to = o.p.clone();
          o.k = 0;
          o.rep = 1 + Math.floor(rnd(0, 2));
          contemplation.evenement('slide', o.p);
          Carnet.remarquer('slide', o.p);
        } else o.t = 3;
      } else if (x < 0.7) {
        o.st = 'dive';
        o.t = rnd(2.5, 4);
        lancerParticule(2, o.p.clone().multiplyScalar(R + 0.01), o.p, 0, 0, 1, 0.12, '#fff');
      } else {
        o.st = 'float';
        o.t = rnd(6, 10);
        o.fish = 0;
      }
    }
  }
}
function z3Lizards(dt) {
  const E = betes.eagle;
  for (const l of betesDesPays.lizards) {
    const night = Horloge.faitNuit(l.p) || l.p.dot(directionDuSoleil) < 0.15;
    if (night || orages.entrer(l.p, 'sable')) {
      l.st = 'hide';
      l.t = 3;
      continue;
    }
    const th =
      (E && E.alt > 0.5 && ['soar', 'dive', 'climb'].includes(E.st) && E.p.dot(l.p) > Math.cos(0.12)) ||
      contemplation.walkers.some(e => e.kind === 'camel' && e.moving && e.p.dot(l.p) > Math.cos(0.02));
    if (th && l.st !== 'hide' && l.st !== 'run') {
      l.st = 'run';
      contemplation.evenement('lizard', l.p);
      Carnet.remarquer('lizard', l.p);
    }
    if (l.st === 'run') {
      if (Animal.marcherVers(l, l.rock, 0.04, dt, () => true) || l.done) {
        l.done = false;
        l.st = 'hide';
        l.t = rnd(8, 14);
      }
      continue;
    }
    if (l.st === 'hide') {
      if ((l.t -= dt) <= 0 && !th) {
        l.st = 'bask';
        l.t = rnd(4, 9);
        l.p.copy(Sphere.autourDe(l.rock, 0.014, q => Planete.altitude(q) > NIVEAU_DES_TERRES, 10) || l.rock);
      }
      continue;
    }
    if (l.st === 'dart') {
      if (Animal.marcherVers(l, l.tg, 0.035, dt, q => Planete.altitude(q) > NIVEAU_DES_TERRES) || l.done) {
        l.done = false;
        l.st = 'bask';
        l.t = rnd(4, 10);
      }
      continue;
    }
    l.moving = 0;
    l.pu = Math.max(0, l.pu - dt);
    if (Math.random() < dt * 0.15) l.pu = 0.8;
    if ((l.t -= dt) <= 0) {
      l.st = 'dart';
      l.tg = Sphere.autourDe(l.rock, 0.025, Planete.estUnDesertASec, 10) || l.rock.clone();
    }
  }
}
/* --- traces, souffle, flaques --- */
const _platA = new V3();
function z3Ground(dt) {
  const vc = contemplation.vc;
  plTraces(dt);
  /* le souffle des bêtes, les matins d'hiver */
  if ((ecosysteme.si === 3 || Planete.estPolaire(vc)) && vc.dot(directionDuSoleil) < 0.35)
    for (const [L, hh] of [
      [contemplation.walkers, 0.75],
      [betes.flock, 0.45],
      [betes.wolves, 0.45],
      [betesDesPays.boars, 0.3]
    ])
      for (const e of L) {
        if (e.p.dot(vc) < Math.cos(0.3) || Math.random() > dt * 0.35) continue;
        const hd = e.head || e.h,
          q = e.p
            .clone()
            .addScaledVector(hd, 0.02 * (e.sc || 1))
            .normalize();
        lancerParticule(
          0,
          q.clone().multiplyScalar(Planete.rayonDuSol(q) + hh * (e.sc || 1) * (e.st === 'rest' ? 0.5 : 1)),
          q,
          0.08,
          0.12,
          1.4,
          0.06,
          '#ffffff',
          -0.2
        );
        Carnet.remarquer('breath', q);
      }
  /* flaques sous l'averse */
  if ((betesDesPays.pudT -= dt) <= 0) {
    betesDesPays.pudT = 2.5;
    for (const s of averses) {
      if (!s.raining || s.p.dot(vc) < Math.cos(0.5) || betesDesPays.puds.length >= 14) continue;
      const q = Sphere.autourDe(
        s.p,
        0.13,
        q => {
          const h = Planete.altitude(q);
          return (
            h > NIVEAU_DES_TERRES + 0.004 &&
            h < 0.1 &&
            !Planete.estDesert(q) &&
            !Planete.estPolaire(q) &&
            /* l'eau ne tient que dans le plat */
            [0, 1.57, 3.14, 4.71].every(a => Math.abs(Planete.altitude(Sphere.decaler(q, 0.011, a, _platA)) - h) < 0.0014)
          );
        },
        14
      );
      if (q && !natureDesPays.champ(q) && !betesDesPays.puds.some(p => p.p.dot(q) > Math.cos(0.025)))
        betesDesPays.puds.push({ p: q, t: 0, life: rnd(120, 200) * (ecosysteme.si === 1 ? 0.55 : 1), s: rnd(0.6, 1.1) });
    }
  }
  for (const p of betesDesPays.puds) {
    const rain = Planete.pleut(p.p);
    if (rain) {
      p.t = Math.min(p.t, p.life * 0.4);
      if (Math.random() < dt * 1.5)
        lancerParticule(
          2,
          Sphere.decaler(p.p, rnd(0, 0.006), rnd(0, TAU), new V3()).multiplyScalar(Planete.rayonDuSol(p.p) + 0.01),
          p.p,
          0,
          0,
          0.7,
          0.05,
          '#fff'
        );
    }
    p.t += dt;
  }
  if (betesDesPays.puds.some(p => p.t > p.life)) betesDesPays.puds = betesDesPays.puds.filter(p => p.t <= p.life);
  for (const d of betesDesPays.digs) d.t += dt;
  if (betesDesPays.digs.some(d => d.t > d.life)) betesDesPays.digs = betesDesPays.digs.filter(d => d.t <= d.life);
}
/* chacun garde sa place : les grosses bêtes du sol se repoussent doucement quand elles se chevauchent (même d'espèces différentes) */
const SPR = { deer: 0.02, camel: 0.027, peng: 0.017 },
  /* ce que le corps dépasse, devant et derrière */
  SPL = { deer: 0.025, camel: 0.031 };
