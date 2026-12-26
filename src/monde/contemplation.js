/* ================= Contemplation : la planète comme décor vivant (eau, pluie, ombre, neige, sable) ================= */
class Laie extends Animal {}
class Marcassin extends Animal {}
class Pic extends Animal {
  cueillirDesFourmis(dt) {
    /* le pic vert descend au nid, pioche, puis remonte ; true tant qu'il s'en occupe */
    const t = this.tree;
    if (this.st === 'gfly' || this.st === 'gback') {
      this.k += dt / this.dur;
      const k = Math.min(1, this.k),
        a = this.st === 'gfly' ? t.p : this.g,
        b = this.st === 'gfly' ? this.g : t.p;
      this.p.copy(a).lerp(b, k).normalize();
      Animal.orienter(this, b, 1);
      if (k >= 1) {
        if (this.st === 'gfly') {
          this.st = 'ant';
          this.t = rnd(12, 18);
          contemplation.evenement('antpic', this.g);
          Carnet.remarquer('antpic', this.g);
        } else {
          this.st = 'peck';
          this.t = rnd(18, 35);
        }
      }
      return true;
    }
    if (this.st === 'ant') {
      this.p.copy(this.g);
      Animal.orienter(this, this.nest.p, 1);
      z8Eat(this.nest, this.g, dt, 1.1);
      if ((this.t -= dt) <= 0 || this.nest.home) {
        this.st = 'gback';
        this.k = 0;
      }
      return true;
    }
    this.antCd = (this.antCd ?? rnd(5, 25)) - dt;
    if (this.st !== 'peck' || this.antCd > 0 || Horloge.faitNuit(this.p)) return false;
    this.antCd = 8;
    const N = vieDesFourmis.foret(this.p, 0.5, false);
    if (!N) return false;
    this.antCd = rnd(70, 120);
    this.nest = N;
    N.busy = 60;
    this.g = Sphere.decaler(N.p, 0.023, rnd(0, TAU), new V3());
    this.drum = 0;
    this.st = 'gfly';
    this.k = 0;
    this.dur = Sphere.distance(t.p, this.g) / 0.05 + 1;
    return true;
  }
}
class Loutre extends Animal {}
class Lezard extends Animal {}
var betesDesPays = { prints: [], puds: [], digs: [], boars: [], kids: [], wps: [], otters: [], lizards: [], voles: [], holes: [], pudT: 0 };

const BOC = '#4b3a2f',
  BOD = '#2f241d';
const z3BoarGeo = (c1, c2, stripes) =>
  Forme.assembler([
    [Forme.sphere(0.13, 10, 8), c1, Forme.placeSimple(0, 0.2, 0, 0.85, 0.85, 1.45)],
    [Forme.sphere(0.1, 8, 6), c2, Forme.placeSimple(0, 0.25, 0.1, 0.9, 1, 1)],
    [Forme.boite(0.03, 0.06, 0.26), c2, Forme.placeSimple(0, 0.31, 0.02)],
    [Forme.cone(0.075, 0.16, 7), c1, Forme.placeSimple(0, 0.19, 0.24, 1, 1, 1, Math.PI / 2)],
    [Forme.cylindre(0.03, 0.03, 0.02, 8), '#d9a5a0', Forme.placeSimple(0, 0.19, 0.325, 1, 1, 1, Math.PI / 2)],
    ...Forme.yeux(0.035, 0.23, 0.24, 0.009),
    [Forme.cone(0.025, 0.05, 4), c2, Forme.placeSimple(0.045, 0.28, 0.17)],
    [Forme.cone(0.025, 0.05, 4), c2, Forme.placeSimple(-0.045, 0.28, 0.17)],
    ...(stripes
      ? [-0.05, -0.017, 0.017, 0.05].map(x => [
          Forme.boite(0.012, 0.006, 0.26),
          '#e2cfa3',
          Forme.placeSimple(x, 0.285 - Math.abs(x) * 0.6, 0)
        ])
      : [
          [Forme.cone(0.008, 0.04, 4), '#f2ede2', Forme.placeSimple(0.03, 0.17, 0.3, 1, 1, 1, -0.6)],
          [Forme.cone(0.008, 0.04, 4), '#f2ede2', Forme.placeSimple(-0.03, 0.17, 0.3, 1, 1, 1, -0.6)]
        ]),
    ...[
      [0.06, 0.1],
      [-0.06, 0.1],
      [0.06, -0.1],
      [-0.06, -0.1]
    ].map(([x, z]) => [Forme.boite(0.035, 0.12, 0.035), c2, Forme.placeSimple(x, 0.06, z)]),
    [Forme.cylindre(0.006, 0.004, 0.08, 4), c2, Forme.placeSimple(0, 0.24, -0.19, 1, 1, 1, -0.6)]
  ]);
const WPG = '#6f9e3c';
const z3WpGeo = Forme.assembler([
  [Forme.sphere(0.04, 8, 6), WPG, Forme.placeSimple(0, 0, 0, 0.85, 1.3, 0.85)],
  [Forme.sphere(0.03, 8, 6), '#e9e2a0', Forme.placeSimple(0, -0.005, 0.02, 0.8, 1.1, 0.6)],
  [Forme.sphere(0.028, 8, 6), WPG, Forme.placeSimple(0, 0.055, 0.01)],
  [Forme.sphere(0.02, 6, 5), '#d8302a', Forme.placeSimple(0, 0.074, 0.003, 1, 0.7, 1.25)],
  [Forme.boite(0.034, 0.012, 0.012), '#222222', Forme.placeSimple(0, 0.052, 0.026)],
  [Forme.cone(0.008, 0.045, 4), '#6a6a6a', Forme.placeSimple(0, 0.053, 0.056, 1, 1, 1, Math.PI / 2)],
  ...Forme.yeux(0.016, 0.061, 0.03, 0.005),
  [Forme.boite(0.025, 0.07, 0.008), '#3f5a22', Forme.placeSimple(0, -0.065, -0.022, 1, 1, 1, 0.25)]
]);
const z3WpW = side => Forme.assembler([[Forme.boite(0.07, 0.006, 0.05), '#577f2e', Forme.placeSimple(side * 0.035, 0, 0)]]);
const OTC = '#5b3f2b';
const z3OtterGeo = Forme.assembler([
  [Forme.sphere(0.05, 10, 8), OTC, Forme.placeSimple(0, 0.03, 0, 0.85, 0.7, 2.2)],
  [Forme.sphere(0.036, 8, 6), OTC, Forme.placeSimple(0, 0.05, 0.11, 1, 0.9, 1.1)],
  [Forme.sphere(0.026, 8, 6), '#c9a77f', Forme.placeSimple(0, 0.04, 0.137, 1, 0.8, 1)],
  [Forme.sphere(0.007, 5, 4), '#111111', Forme.placeSimple(0, 0.05, 0.162)],
  ...Forme.yeux(0.018, 0.066, 0.132, 0.006),
  [Forme.sphere(0.01, 5, 4), OTC, Forme.placeSimple(0.026, 0.08, 0.1)],
  [Forme.sphere(0.01, 5, 4), OTC, Forme.placeSimple(-0.026, 0.08, 0.1)],
  [Forme.cone(0.024, 0.17, 6), OTC, Forme.placeSimple(0, 0.025, -0.18, 1, 0.7, 1, -Math.PI / 2)],
  [Forme.sphere(0.012, 5, 4), '#3f2b1d', Forme.placeSimple(0.035, 0.0, 0.07)],
  [Forme.sphere(0.012, 5, 4), '#3f2b1d', Forme.placeSimple(-0.035, 0.0, 0.07)],
  [Forme.sphere(0.03, 8, 6), '#c9a77f', Forme.placeSimple(0, 0.005, 0.04, 0.9, 0.5, 1.6)]
]);
const LZC = '#a9a24a',
  LZD = '#6d6a2c';
const z3LizGeo = Forme.assembler([
  [Forme.sphere(0.02, 8, 6), LZC, Forme.placeSimple(0, 0.012, 0, 0.9, 0.5, 2.2)],
  [Forme.sphere(0.014, 6, 5), LZC, Forme.placeSimple(0, 0.016, 0.05, 1, 0.7, 1.4)],
  ...Forme.yeux(0.009, 0.022, 0.058, 0.0035),
  [Forme.cone(0.009, 0.09, 5), LZC, Forme.placeSimple(0, 0.01, -0.08, 1, 0.5, 1, -Math.PI / 2)],
  [Forme.boite(0.04, 0.005, 0.006), LZD, Forme.placeSimple(0, 0.005, 0.026)],
  [Forme.boite(0.04, 0.005, 0.006), LZD, Forme.placeSimple(0, 0.005, -0.024)],
  [Forme.sphere(0.006, 4, 3), LZD, Forme.placeSimple(0.008, 0.021, 0.01)],
  [Forme.sphere(0.006, 4, 3), LZD, Forme.placeSimple(-0.006, 0.021, -0.012)]
]);
const z3Sow = Forme.enNombreAvecContour(z3BoarGeo(BOC, BOD), 2, 0.02),
  z3Piglet = Forme.enNombreAvecContour(z3BoarGeo('#9a7552', '#6e5038', 1), 8, 0.016),
  z3Wp = Forme.enNombreAvecContour(z3WpGeo, 3, 0.01),
  z3WpL = Forme.enNombreAvecContour(z3WpW(1), 3, 0),
  z3WpR = Forme.enNombreAvecContour(z3WpW(-1), 3, 0);
const z3Otter = Forme.enNombreAvecContour(z3OtterGeo, 3, 0.012),
  z3Liz = Forme.enNombreAvecContour(z3LizGeo, 4, 0.008);
const z3Print = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.cylindre(0.02, 0.02, 0.004, 7), '#ffffff', Forme.placeSimple(0, 0, 0, 1, 1, 1.4)]]),
    160,
    0
  ),
  z3Pud = Forme.enNombreAvecContour(Forme.assembler([[Forme.cylindre(0.1, 0.1, 0.006, 14), '#ffffff', Forme.placeSimple(0, 0, 0)]]), 14, 0);
const z3Dig = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.05, 0.06, 0.008, 9), '#ffffff', Forme.placeSimple(0, 0, 0, 1, 1, 1.3)],
    [Forme.sphere(0.02, 5, 4), '#ffffff', Forme.placeSimple(0.035, 0.004, 0.03)],
    [Forme.sphere(0.016, 5, 4), '#ffffff', Forme.placeSimple(-0.03, 0.004, -0.035)]
  ]),
  24,
  0
);
const okOt = q => {
  const h = Planete.altitude(q);
  return h < -0.004 && h > -0.04 && !Planete.estPolaire(q);
};

function z3Shore(c, r) {
  for (let i = 0; i < 300; i++) {
    const q = Sphere.autourDe(
      c,
      r,
      q => {
        const h = Planete.altitude(q);
        return h > 0.0 && h < 0.014 && !Planete.estPolaire(q) && !Planete.estDesert(q);
      },
      1
    );
    if (!q) continue;
    for (let a = 0; a < 8; a++) {
      const w = Sphere.decaler(q, 0.016, (a * TAU) / 8, new V3());
      if (Planete.altitude(w) < -0.006 && !Planete.estGelee(w)) return { p: q, w };
    }
  }
  return null;
}
function czStart5() {
  {
    const c =
      Sphere.chercherLieu(
        q => Planete.convientAuxCerfs(q) && Planete.bruitDeForet(q) > 0.05 && (!betes.pack || betes.pack.home.dot(q) < Math.cos(0.3))
      ) || Sphere.chercherLieu(Planete.convientAuxCerfs);
    if (c) {
      const S = new Laie({
        p: c.clone(),
        head: Sphere.capAuHasard(c),
        home: c.clone(),
        st: 'forage',
        t: 2,
        ph: rnd(0, 9),
        sc: TAILLES.boar
      });
      betesDesPays.boars.push(S);
      for (let i = 0; i < 4; i++)
        betesDesPays.kids.push(
          new Marcassin({
            p: Sphere.autourDe(c, 0.01, Planete.convientAuxCerfs, 10) || c.clone(),
            head: Sphere.capAuHasard(c),
            mom: S,
            i,
            ph: rnd(0, 9),
            sc: TAILLES.piglet
          })
        );
    }
  }
  for (let i = 0; i < 2; i++) {
    const t = pick(arbres.filter(t => t.amt >= 1.5 && Planete.bruitDeForet(t.p) > 0.05 && !Planete.estPolaire(t.p)));
    if (t)
      betesDesPays.wps.push(
        new Pic({
          tree: t,
          ang: rnd(0, TAU),
          st: 'peck',
          t: rnd(15, 30),
          drum: 0,
          dT: rnd(2, 5),
          ph: rnd(0, 9),
          p: t.p.clone(),
          head: Sphere.capAuHasard(t.p),
          k: 0
        })
      );
  }
  {
    const c = Sphere.chercherLieu(q => okOt(q) && Planete.altitude(q) > -0.02);
    if (c)
      for (let i = 0; i < 2; i++) {
        const p = Sphere.autourDe(c, 0.02, okOt, 20) || c.clone();
        betesDesPays.otters.push(
          new Loutre({ p, h: Sphere.capAuHasard(p), head: null, st: 'swim', t: rnd(4, 9), home: c.clone(), id: i, ph: rnd(0, 9), k: 0 })
        );
      }
  }
  if (biomes.des) {
    const rk = rochers.filter(r => Planete.estDesert(r.p));
    for (let i = 0; i < 3; i++) {
      const r = pick(rk),
        c = r ? r.p : Sphere.chercherLieu(q => Planete.estDesert(q) && Planete.altitude(q) > NIVEAU_DES_TERRES);
      if (!c) break;
      const p = Sphere.autourDe(c, 0.02, q => Planete.estDesert(q) && Planete.altitude(q) > NIVEAU_DES_TERRES, 20) || c.clone();
      betesDesPays.lizards.push(
        new Lezard({ p, head: Sphere.capAuHasard(p), rock: c.clone(), st: 'bask', t: rnd(3, 8), ph: rnd(0, 9), pu: 0 })
      );
    }
  }
  for (const o of betesDesPays.otters) o.head = o.h;
  const L = [
    z3VoleStart,
    fl3Start,
    z8Start,
    z9Start,
    zaStart,
    vgStart,
    zsStart,
    zgStart,
    rvStart,
    cfFade,
    () => Regard.suivre(null),
    cyStart,
    wvBake,
    eaStart,
    ceStart,
    alStart,
    rcStart,
    ocStart,
    svStart,
    vjStart,
    pmStart,
    () => {
      reveries.duelT = rnd(30, 70);
    }
  ];
  if (chargement.on) chargement.q = L;
  else for (const f of L) f();
}
/* le tronc d'un arbre : échelle et rayon à une hauteur donnée (pour s'y accrocher) */

function z3Reset() {
  if (vieDesManchots && !contemplation.walkers.some(e => e.kind === 'peng')) vieDesManchots.C = null;
  if (vieDesSuricates) vieDesSuricates.C = null;
  if (grillons) {
    grillons.P = [];
    grillons.rings = [];
  }
  vieDesPlantes.arreter();
  if (vieDesFourmis) vieDesFourmis.nests = [];
  if (vieDesAbeilles) vieDesAbeilles.H = [];
  if (vieDesBancs) vieDesBancs.S = [];
  for (const p of betes.dolph) p.hunt = null;
  reveries.duel = null;
  reveries.jelly = [];
  reveries.motes = [];
  reveries.fl = [];
  for (const w of contemplation.walkers) {
    w.duel = null;
  }
  if (typeof z5Mote !== 'undefined') z5Mote.geometry.setDrawRange(0, 0);
  if (grEl)
    for (const e of grEl) {
      e.style.opacity = 0;
      e.dataset.o = 0;
    }
  orages.ev = null;
  orages.lines = [];
  orages.vis = 0;
  if (wxEl) wxEl.style.opacity = wxFl.style.opacity = 0;
  wxPts.visible = wxWhirl.visible = wxLine.visible = false;
  for (const k of ['prints', 'puds', 'digs', 'boars', 'kids', 'wps', 'otters', 'lizards', 'voles', 'holes']) betesDesPays[k] = [];
}
/* --- boire, s'abriter, chercher l'ombre --- */

function z3Herd(members, lead, dt) {
  if (!lead || members.some(m => m.z3) || Horloge.faitNuit(lead.p) || members.some(m => m.st === 'flee' || m.run > 0)) return;
  lead.th3 = (lead.th3 || rnd(0, 120)) + dt * (ecosysteme.si === 1 ? 1.7 : 1);
  let k = null,
    base = null;
  if (Planete.pleut(lead.p) && ecosysteme.si !== 3) {
    const t = memoireDesLieux.arbre(lead, 0.12);
    if (t) {
      k = 'shelter';
      base = t;
    }
  } else if (ecosysteme.si === 1 && lead.p.dot(directionDuSoleil) > (ecosysteme.dry > 0.4 ? 0.76 : 0.9) && Math.random() < dt * 0.1) {
    const t = memoireDesLieux.arbre(lead, 0.12);
    if (t) {
      k = 'shade';
      base = t;
    }
  } else if (lead.th3 > 170 && Math.random() < dt * 0.2) {
    const sp = vieDesPlantes.on ? vieDesPlantes.gue(lead.p) : ruGue(lead.p) || z3Shore(lead.p, 0.3);
    if (sp) {
      k = 'drink';
      base = sp;
    } else lead.th3 = 100;
  }
  if (!k) return;
  const libre = q => !Sphere.plusProche(arbres, q, 0.03, t => !t.dead) && !Sphere.plusProche(rochers, q, 0.055, t => !t.dead);
  const taken = [];
  members.forEach((m, i) => {
    const p =
      k === 'drink'
        ? i
          ? Sphere.placeLibre(
              base.p,
              base.ru ? 0.16 : 0.07,
              q =>
                base.ru
                  ? Planete.distanceAuRuisseau(q) > 0.002 && Planete.distanceAuRuisseau(q) < 0.019 && !Planete.estTropRaide(q) && libre(q)
                  : Planete.altitude(q) > -0.002 && Planete.altitude(q) < 0.03 && libre(q),
              taken,
              base.ru ? 0.062 : 0.05,
              base.ru ? 220 : 60
            ) || base.p.clone()
          : base.p.clone()
        : Sphere.placeLibre(
            base.p,
            0.13,
            q =>
              q.dot(base.p) < Math.cos(0.026) &&
              Planete.altitude(q) > NIVEAU_DES_TERRES &&
              !Planete.estTropRaide(q) &&
              !Planete.estMouille(q, 0.012) &&
              libre(q),
            taken,
            0.062,
            160
          ) || m.p.clone();
    taken.push(p);
    m.z3 = {
      k,
      p,
      w: k === 'drink' ? (base.ru ? ruClose(p) || base.w : Sphere.decaler(base.w, 0.004 * (i % 3), i * 2, new V3())) : null,
      lead: i === 0
    };
  });
}
/* --- sangliers --- */
function z3Boars(dt) {
  for (const S of betesDesPays.boars) {
    if (S.et && grandEte.bete(S, S.et, dt)) continue;
    const kids = betesDesPays.kids.filter(k => k.mom === S),
      night = Horloge.faitNuit(S.p);
    const fox = betes.foxes.find(f => f.st !== 'sleep' && kids.some(k => k.p.dot(f.p) > Math.cos(0.04)));
    S.cc = Math.max(0, (S.cc || 0) - dt);
    if (fox && S.st !== 'charge' && !(S.cc > 0)) {
      S.cc = 90;
      S.st = 'charge';
      S.t = 2.5;
      S.fox = fox;
      Sons.bruit('grunt', S.p);
      contemplation.evenement('charge', S.p);
      Carnet.remarquer('charge', S.p);
    }
    if (S.st === 'charge') {
      Animal.marcherVers(S, S.fox.p, 0.03, dt, Planete.convientALaCourse);
      if (S.fox.st !== 'pounce') {
        S.fox.st = 'walk';
        S.fox.tg = z2Away(S.fox, S, 0.15);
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
      const n = Sphere.plusProche(arbres, t.p, 0.16, x => x !== t && x.amt >= 1.5 && x.p.dot(t.p) < Math.cos(0.03));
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
        const fish = Math.random() < 0.5;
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
      l.tg = Sphere.autourDe(l.rock, 0.025, q => Planete.estDesert(q) && Planete.altitude(q) > NIVEAU_DES_TERRES, 10) || l.rock.clone();
    }
  }
}
/* --- traces, souffle, flaques --- */
function z3Ground(dt) {
  const vc = contemplation.vc,
    cv = Math.cos(0.45),
    snow = ecosysteme.snow > 0.35;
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
          return h > NIVEAU_DES_TERRES + 0.004 && h < 0.1 && !Planete.estDesert(q) && !Planete.estPolaire(q);
        },
        6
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
const SPR = { deer: 0.031, camel: 0.045, peng: 0.017 };
/* collisions : les bêtes au sol se repoussent entre elles et contournent troncs, rochers et cactus.
   Le prédateur et sa proie ne se repoussent pas (sinon plus de chasse) ; l'ours qui se gratte, l'écureuil, le lézard sous sa pierre ont leurs exceptions */
class Collisions {
  O = [];
  oT = 0;

  obstacles() {
    const vc = contemplation.vc,
      cv = Math.cos(0.9),
      O = [];
    for (const t of arbres) {
      if (t.dead || !(t.amt >= 1 || t.sap) || t.p.dot(vc) < cv) continue;
      O.push({ p: t.p, r: (0.07 * Dessin.hauteurDuTronc(t) + 0.006) / R, k: 't', o: t });
    }
    for (const t of rochers) {
      if (t.dead || t.p.dot(vc) < cv) continue;
      const k = t.amt < 1 ? 0.55 * 1.3 : 0.42 + Math.min(t.amt, 3) * 0.3;
      O.push({ p: t.p, r: (0.15 * 1.6 * t.s * k) / R, k: 'r', o: t });
    }
    for (const c of CACTI) if (c.p.dot(vc) > cv) O.push({ p: c.p, r: c.r, k: 'c', o: c });
    for (const c of relief.S) if (c.p.dot(vc) > cv) O.push({ p: c.p, r: 0.009 * c.s, k: 'c', o: c });
    if (vieDesSuricates.C && vieDesSuricates.C.p.dot(vc) > cv) {
      O.push({ p: vieDesSuricates.C.perch, r: 0.014, k: 'n', o: vieDesSuricates.C });
      for (const h of vieDesSuricates.C.holes) O.push({ p: h.p, r: 0.013, k: 'n', o: h });
    }
    if (cercleDeVie.on) {
      for (const b of cercleDeVie.R) if (b.p.dot(vc) > cv) O.push({ p: b.p, r: 0.021 * b.k, k: 'c', o: b });
      for (const l of cercleDeVie.L) if (l.on && l.p.dot(vc) > cv) for (const a of l.q) O.push({ p: a, r: 0.009, k: 'c', o: l });
      for (const c of betes.carcass)
        if (c.who && c.p.dot(vc) > cv)
          O.push({ p: c.p, r: cercleDeVie.V.some(v => v.cc === c && (v.st === 'sol' || v.st === 'desc')) ? 0.078 : 0.024, k: 'c', o: c });
    }
    if (savaneEtLagune.on) for (const W of savaneEtLagune.W) if (W.p.dot(vc) > cv) O.push({ p: W.p, r: 0.021 * W.k, k: 'n', o: W });
    if (alliances.on) {
      if (alliances.B && alliances.B.home.dot(vc) > cv) O.push({ p: alliances.B.home, r: 0.012, k: 'n', o: alliances.B });
    }
    if (savane.on) {
      for (const A of savane.A) if (A.p.dot(vc) > cv) O.push({ p: A.p, r: 0.0065, k: 'c', o: A });
      if (savane.F) O.push({ p: savane.F.nid, r: 0.024, k: 'n', o: savane.F });
    }
    for (const g of REGISTRE) if (g.obs) g.obs(O, vc, cv);
    if (jungle.on && jungle.c.dot(vc) > cv - 0.2) {
      for (const E of jungle.E) O.push({ p: E.p, r: 0.0092 * E.s, k: 'c', o: E });
      for (const f of jungle.H) O.push({ p: f.p, r: 0.0045, k: 'c', o: f });
      if (jungle.A) O.push({ p: Sphere.decalerVers(jungle.A.p, jungle.A.h, -0.016), r: 0.034, k: 'c', o: jungle.A });
      if (jungle.N) O.push({ p: jungle.N.p, r: 0.011, k: 'c', o: jungle.N });
      if (jungle.en) O.push({ p: jungle.en.p, r: 0.0055, k: 'c', o: jungle.en });
      if (jungle.br) O.push({ p: jungle.br.p, r: 0.004, k: 'c', o: jungle.br });
      O.push({ p: jungle.B, r: JGE - 0.004, k: 'n', o: jungle });
    }
    if (bushAustralien.on && bushAustralien.c.dot(vc) > cv - 0.2) {
      for (const E of bushAustralien.E) O.push({ p: E.p, r: 0.006 * E.s, k: 'c', o: E });
      for (const T of bushAustralien.T) O.push({ p: T.p, r: 0.0075 * T.s, k: 'c', o: T });
      for (const N of bushAustralien.N) O.push({ p: N.p, r: 0.012 * N.s, k: 'c', o: N });
      if (bushAustralien.R) O.push({ p: bushAustralien.R.p, r: 0.05 * bushAustralien.R.s, k: 'c', o: bushAustralien.R });
      if (bushAustralien.J) O.push({ p: bushAustralien.J.nid, r: 0.019, k: 'c', o: bushAustralien.J });
      O.push({ p: bushAustralien.B, r: OZE - 0.004, k: 'n', o: bushAustralien });
    }
    for (const n of vieDesFourmis.nests) if (n.p.dot(vc) > cv) O.push({ p: n.p, r: 0.012, k: 'n', o: n });
    this.O = O;
    this.v = (this.v || 0) + 1;
  }

  propager(dt) {
    const A = [],
      vc = contemplation.vc,
      cv = Math.cos(1);
    const add = (x, r, ok, cls, no) => {
      if (x.p.dot(vc) > cv) A.push([x, r, ok, cls, no]);
    };
    const fr = x => (x.cra && x.cra.k === 'frotte' ? 't' : 0);
    for (const x of betes.flock) add(x, 0.036 * (0.25 + 0.75 * x.sc), Planete.convientALaCourse, 0, fr(x));
    for (const w of betes.wolves) add(w, 0.023 * (w.sc || 1), Planete.convientALaCourse, 'wolf', fr(w));
    const pr =
      betes.pack && betes.pack.st === 'hunt' ? betes.pack.prey : null; /* la proie, elle, ne repousse pas les loups qui la chassent */
    for (const e of contemplation.walkers)
      if (e.kind !== 'peng')
        add(e, (SPR[e.kind] || 0.02) * Math.min(1, (e.sc || 1.45) / 1.45 + 0.2), e.ok || Planete.convientALaCourse, 0, fr(e));
    if (savaneEtLagune.on && savaneEtLagune.G)
      for (const e of savaneEtLagune.G.M) add(e, e.petit ? 0.02 : (0.036 * e.sc) / 1.2, Planete.convientAuxElephants);
    for (const g of REGISTRE) if (g.spread) g.spread(add);
    if (jungle.on) {
      for (const m of jungle.C.M)
        if (m.eau < 0.1 && !['bain', 'plonge', 'cache'].includes(jungle.C.st)) add(m, m.petit ? 0.008 : 0.0125, jgOk, 0, 'n');
        else if (m.eau >= 0.1 && jungle.C.st === 'bain')
          add(m, m.petit ? 0.0062 : 0.0098, q => Planete.altitude(q) < NIVEAU_DES_TERRES + 0.02, 0, 'trcn');
      if (['marche', 'guette', 'assis', 'face'].includes(jungle.J.st)) add(jungle.J, 0.02, jgOk, 0, 'n');
      add(jungle.X, 0.021, jgOk, 0, 'nc');
      if (jungle.G) add(jungle.G, 0.007, jgOk, 0, 'nc');
      if (jungle.W && jungle.W.M.eau < 0.1 && jungle.W.st !== 'nage') add(jungle.W.M, 0.021, jgOk, 0, 'n');
    }
    if (bushAustralien.on) {
      for (const m of bushAustralien.K.M) add(m, 0.0215, ozOk, 0, 'n');
      add(bushAustralien.M, 0.014, ozOk, 0, 'n');
      if (bushAustralien.W && bushAustralien.W.st !== 'dort') add(bushAustralien.W, 0.011, ozOk, 0, 'n');
      if (bushAustralien.H[0].st !== 'abri') add(bushAustralien.H[0], 0.007, ozOk, 0, 'nc');
    }
    if (savane.on) {
      for (const m of savane.G.M) if (savane.G.st !== 'duel') add(m, m.petit ? 0.013 : 0.021, Planete.convientAuxElephants, 0, 'n');
      if (savane.F && savane.F.st !== 'dort') add(savane.F, 0.009, Planete.convientAuxElephants, 'pred', 'n');
      if (savane.M && !['ruche', 'festin'].includes(savane.M.st)) add(savane.M.R, 0.013, Planete.convientAuxElephants);
    }
    if (alliances.on) {
      if (alliances.L && alliances.L.st !== 'bond') add(alliances.L, 0.022, Planete.convientALaCourse, 'pred');
      if (alliances.B && alliances.B.st !== 'in') add(alliances.B, 0.018, Planete.convientALaCourse, 'pred');
    }
    for (const f of betes.foxes) if (f.st !== 'pounce' && !f.mouse) add(f, 0.017, Planete.convientALaCourse, 'pred', fr(f));
    for (const b of betes.bears)
      add(b, 0.04, Planete.convientALaCourse, 0, b.ea ? 'trcn' : b.st === 'scratch' || b.st === 'toTree' ? 't' : 0);
    for (const b of betesDesPays.boars) add(b, 0.032, Planete.convientALaCourse);
    for (const k of betesDesPays.kids) add(k, 0.018, Planete.convientALaCourse);
    for (const r of lapins) if (r.alive && !r.held) add(r, 0.02, Planete.convientALaCourse, 'prey');
    for (const g of betes.hogs) add(g, 0.016, Planete.convientALaCourse, 'prey');
    for (const q of betes.squirrels) if (q.st === 'ground' || q.st === 'run') add(q, 0.011, Planete.convientALaCourse, 'prey', 't');
    for (const h of betes.herons) add(h, 0.025, () => true, 0, 'trc');
    for (const f of betes.frogs) add(f, 0.011, () => true, 'prey', 'trc');
    for (const l of betesDesPays.lizards) if (l.st !== 'hide') add(l, 0.012, Planete.convientALaCourse, 'prey', 'r');
    for (const v of betesDesPays.voles) if (v.st !== 'hide' && !v.sub) add(v, 0.009, Planete.convientALaCourse, 'prey');
    for (const f of betes.ducks)
      for (const e of [f.mom, ...f.kids])
        add(e, f.kind === 'swan' ? 0.026 : e === f.mom ? 0.0165 : ecosysteme.si > 1 ? 0.0155 : 0.0105, () => true, 0, 'trcn');
    const k = Math.min(1, dt * 5);
    for (let i = 0; i < A.length; i++) {
      const [x, rx, okx, cx] = A[i];
      for (let j = i + 1; j < A.length; j++) {
        const [y, ry, oky, cy] = A[j],
          d = x.p.dot(y.p),
          mm = rx + ry;
        if (d < 1 - mm * mm * 0.5) continue;
        if (pr && ((x === pr && cy === 'wolf') || (y === pr && cx === 'wolf'))) continue;
        if (x.duel && x.duel === y.duel) continue;
        if (((cx === 'pred' || cx === 'wolf') && cy === 'prey') || ((cy === 'pred' || cy === 'wolf') && cx === 'prey')) continue;
        let m = rx + ry;
        if (x.st === 'rest' && y.st === 'rest') m *= 0.94;
        if ((x.lamb && x.mom === y) || (y.lamb && y.mom === x)) m *= 0.8;
        if ((x.cax && (x.cax.o === y || x.cax.o2)) || (y.cax && (y.cax.o === x || y.cax.o2))) m *= 0.2;
        else if ((x.cra && x.cra.o === y) || (y.cra && y.cra.o === x)) m *= x.cra && x.cra.ph && y.cra && y.cra.ph ? 0.2 : 0.5;
        else if ((x.cra && !x.cra.ph) || (y.cra && !y.cra.ph)) m *= 0.62;
        if (d < Math.cos(m)) continue;
        const a = Math.acos(clamp(d, -1, 1)),
          push = (m - a) * 0.5 * k;
        _zt.copy(x.p).sub(y.p);
        if (_zt.lengthSq() < 1e-12) _zt.copy(Sphere.capAuHasard(x.p));
        _zt.addScaledVector(x.p, -x.p.dot(_zt)).normalize();
        _zb.copy(x.p).addScaledVector(_zt, push).normalize();
        if (okx(_zb)) x.p.copy(_zb);
        _zb.copy(y.p).addScaledVector(_zt, -push).normalize();
        if (oky(_zb)) y.p.copy(_zb);
      }
    }
    /* les corbeaux au sol s'écartent des bêtes (c'est le corbeau qui bouge) */
    for (const c of corbeaux) {
      const j = c.cz;
      if (!j || !j.on || !['forage', 'scav', 'bath'].includes(j.job) || c.p.dot(vc) < cv) continue;
      for (const [x, rx] of A) {
        const m = rx * 0.8 + 0.01,
          d = c.p.dot(x.p);
        if (d > Math.cos(m)) {
          _zt.copy(c.p).sub(x.p).addScaledVector(c.p, -c.p.dot(_zt));
          if (_zt.lengthSq() < 1e-12) _zt.copy(Sphere.capAuHasard(c.p));
          _zt.normalize();
          _zb
            .copy(c.p)
            .addScaledVector(_zt, m - Math.acos(clamp(d, -1, 1)))
            .normalize();
          if (Planete.altitude(_zb) > NIVEAU_DES_TERRES) c.p.copy(_zb);
        }
      }
    }
    /* le décor : on ne traverse plus les troncs, les rochers ni les cactus */
    if ((this.oT -= dt) <= 0) {
      this.oT = 0.5;
      this.obstacles();
    }
    const O = this.O,
      ko = Math.min(1, dt * 8);
    for (const [x, rx, okx, , no] of A) {
      const ra = rx * 0.7;
      if (x.obv !== this.v) {
        x.obv = this.v;
        x.obl = O.filter(o => {
          const m = o.r + ra + 0.05;
          return x.p.dot(o.p) > 1 - m * m * 0.5;
        });
      }
      for (const o of x.obl) {
        if (no && no.includes(o.k)) continue;
        const m = o.r + ra,
          d = x.p.dot(o.p);
        if (d < 1 - m * m * 0.5 || d < Math.cos(m)) continue;
        const a = Math.acos(clamp(d, -1, 1));
        _zt.copy(x.p).sub(o.p);
        if (_zt.lengthSq() < 1e-12) _zt.copy(x.head || x.h || Sphere.capAuHasard(x.p));
        _zt.addScaledVector(x.p, -x.p.dot(_zt)).normalize();
        _zb
          .copy(x.p)
          .addScaledVector(_zt, (m - a) * ko)
          .normalize();
        if (okx(_zb)) x.p.copy(_zb);
        /* une destination dans l'obstacle : on la tient pour atteinte */
        if (x.tg && x.tg.dot(o.p) > Math.cos(m)) x.done = true;
      }
    }
  }
}
const collisions = new Collisions();

/* la cadence : sur un appareil lent, une région sur deux avance à chaque image, d'un pas deux fois plus grand */
class Cadence {
  t = 0;
  n = 0;
  r = [];
  H = [];
  W = null;
  L = null;

  vivre(dt) {
    if ((this.t -= dt) <= 0 || this.W !== contemplation.walkers) {
      this.t = 0.4;
      this.W = contemplation.walkers;
      this.H = [];
      for (const L of new Set(contemplation.walkers.filter(e => e.kind === 'deer').map(e => e.hc))) {
        const m = contemplation.walkers.filter(e => e.kind === 'deer' && e.hc === L).sort((a, b) => a.id - b.id);
        this.H.push([m, m[0]]);
      }
      for (const hd of betes.herds)
        if (hd.lead) this.H.push([[hd.lead, ...betes.flock.filter(s => s.hd === hd && s !== hd.lead)], hd.lead]);
    }
    for (const [m, a] of this.H) z3Herd(m, a, dt);
    this.n++;
    this.L = this.L || [
      z3Boars,
      z3Wps,
      z3Otters,
      z3Lizards,
      z3Voles,
      z3Ground,
      wxSim,
      fl3Sim,
      z5Duel,
      z5Sim,
      z8Sim,
      z9Sim,
      zaSim,
      vgSim,
      zsSim,
      pgSim,
      rvSim,
      ruSim,
      cySim,
      eaSim,
      ceSim,
      alSim,
      rcSim,
      ocSim,
      svSim,
      vjSim,
      pmSim,
      jdSim,
      plSim,
      pfSim,
      gnSim,
      epSim,
      etSim,
      otSim,
      knSim,
      ozSim,
      jgSim,
      ...REGISTRE.map(g => g.sim)
    ];
    if (!this.lx) {
      this.lx = [];
      for (const g of REGISTRE) if (g.lieu) this.lx[this.L.indexOf(g.sim)] = g.lieu;
    }
    const lent = performances.demi && dt < 0.034;
    for (let i = 0; i < this.L.length; i++) {
      const d = dt + (this.r[i] || 0);
      if (lent && (this.n + i) & 1) {
        this.r[i] = d;
        continue;
      }
      if (this.lx[i] && d < 0.19 && (this.n + i) & 3) {
        const c = this.lx[i]();
        if (c && c.dot(contemplation.vc) < 0.55) {
          this.r[i] = d;
          continue;
        }
      }
      this.r[i] = 0;
      this.L[i](d);
    }
    petitsRiens.vivre(dt);
    cxGarde(1);
    collisions.propager(dt);
    cxGarde(0);
    /* corbeaux : bain dans les flaques */
    for (const k of corbeaux) {
      const c = k.cz;
      if (!c || Horloge.faitNuit(k.p) || !['forage', 'roost'].includes(c.job) || Math.random() > dt * 0.03) continue;
      const pd = Sphere.plusProcheParmi(
        betesDesPays.puds.filter(p => p.t < p.life * 0.6 && !Planete.pleut(p.p)),
        k.p,
        0.35
      );
      if (pd) {
        c.job = 'bath';
        c.on = 0;
        c.pd = pd;
        c.spot = Sphere.decaler(pd.p, rnd(0, 0.004), rnd(0, TAU), new V3());
        c.t = rnd(8, 14);
      }
    }
  }
}
const cadence = new Cadence();

function czFrame5(rdt, now) {
  sommeilDuCalcul.mesurerSysteme(z3VoleFrame, rdt, now);
  orages.dessiner(rdt, now);
  reveries.dessiner(rdt, now);
  sommeilDuCalcul.mesurerSysteme(z5Frame, rdt, now);
  sommeilDuCalcul.mesurerSysteme(z8Frame, rdt, now);
  sommeilDuCalcul.mesurerSysteme(z9Frame, rdt, now);
  sommeilDuCalcul.mesurerSysteme(zaFrame, rdt, now);
  vieDesPlantes.dessiner();
  sommeilDuCalcul.mesurerSysteme(zsFrame, rdt, now);
  sommeilDuCalcul.mesurerSysteme(pgFrame, rdt, now);
  sousBois.dessiner(rdt, now);
  mtFrame(rdt, now);
  ruFrame(rdt, now);
  eauDuMonde.dessiner(rdt, now);
  sommeilDuCalcul.mesurerSysteme(eaFrame, rdt, now);
  sommeilDuCalcul.mesurerSysteme(ceFrame, rdt, now);
  sommeilDuCalcul.mesurerSysteme(alFrame, rdt, now);
  sommeilDuCalcul.mesurerSysteme(rcFrame, rdt, now);
  sommeilDuCalcul.mesurerSysteme(ocFrame, rdt, now);
  sommeilDuCalcul.mesurerSysteme(svFrame, rdt, now);
  sommeilDuCalcul.mesurerSysteme(vjFrame, rdt, now);
  sommeilDuCalcul.mesurerSysteme(pmFrame, rdt, now);
  grandJardin.dessiner(rdt, now);
  plFrame();
  sommeilDuCalcul.mesurerSysteme(pfFrame, rdt, now);
  grandeNuitDHiver.dessiner(rdt, now);
  sommeilDuCalcul.mesurerSysteme(epFrame, rdt, now);
  grandEte.dessiner(rdt, now);
  sommeilDuCalcul.mesurerSysteme(otFrame, rdt, now);
  sommeilDuCalcul.mesurerSysteme(knFrame, rdt, now);
  bushAustralien.dessiner(rdt, now);
  sommeilDuCalcul.mesurerSysteme(jgFrame, rdt, now);
  for (const g of REGISTRE)
    if (sommeilDuCalcul.ok.has(g.k)) sommeilDuCalcul.mesurerSysteme(g.frame, rdt, now);
    else g.frame(rdt, now);
  sommeilDuCalcul.n++;
  sommeilDuCalcul.tour = vuesAllegees.tour;
  ambianceLumineuse.dessiner(rdt, now);
  petitsRiens.dessiner(rdt, now);
  grandSoin.battre(rdt);
  grillons.dessiner(rdt, now);
  let i = 0;
  const va = vanim;
  for (const S of betesDesPays.boars) {
    if (!S.vp) S.vp = S.p.clone();
    else Dessin.suivreLeSol(S.vp, S.p, Math.min(1, rdt * 6));
    const root = S.st === 'root',
      r = gestes.etape(S, rdt, 0.12 * S.sc, {
        f: S.st === 'sleep' ? 1 : 0,
        h: root ? 0.75 + 0.2 * Math.sin(now * 9) : S.st === 'charge' ? 0.35 : S.st === 'sleep' ? 0.3 : 0.12,
        y: root ? 0.45 * Math.sin(now * 4) : S.moving ? 0 : Dessin.regardVague(now, S.ph, 0.5),
        g: S.st === 'charge' ? 1 : 0,
        tp: S.st === 'charge' ? 1.2 : 0
      }),
      sl = S.st === 'sleep',
      wal = S.st === 'wallow';
    r.mg = root;
    Dessin.repereEn(
      S.vp,
      Dessin.tourDeFace(S.vp, S.head),
      Planete.rayonDuSol(S.vp) + Math.abs(Math.sin(r.ph)) * 0.03 * r.a - (wal ? 0.05 : 0) - r.f * 0.09 * S.sc,
      S.sc,
      root ? 0.12 : S.st === 'charge' ? 0.06 * Math.sin(r.ph) : 0,
      wal ? Math.sin(now * 2.2 + S.ph) * 1.2 : sl ? 0.35 : Math.sin(r.ph) * 0.05 * r.a,
      0,
      sl ? 1 + 0.03 * Math.sin(now * 1.3 + S.ph) : 1
    );
    gestesJustes.poserEn(z3Sow, i, r, 0.6 * Math.sin(now * 6 + S.ph));
    z3Sow.setMatrixAt(i++, _zM);
  }
  z3Sow.count = i;
  i = 0;
  for (const k of betesDesPays.kids) {
    if (!k.vp) k.vp = k.p.clone();
    else Dessin.suivreLeSol(k.vp, k.p, Math.min(1, rdt * 7));
    const r = gestes.etape(k, rdt, 0.12 * k.sc, {
        f: k.st === 'sleep' ? 1 : 0,
        h: k.st === 'root' ? 0.7 + 0.2 * Math.sin(now * 10 + k.ph) : 0.1,
        y: k.moving ? 0 : Dessin.regardVague(now, k.ph, 0.7),
        g: k.hop > 0 ? 1 : 0,
        tp: k.hop > 0 ? 1.3 : 0.3
      }),
      hp = k.hop > 0 ? Math.abs(Math.sin(k.hop * 9)) * 0.09 : 0;
    Dessin.repereEn(
      k.vp,
      Dessin.tourDeFace(k.vp, k.head),
      Planete.rayonDuSol(k.vp) + Math.abs(Math.sin(r.ph)) * 0.02 * r.a + hp - r.f * 0.09 * k.sc,
      k.sc,
      -hp * 2,
      k.st === 'sleep' ? 0.5 : k.st === 'play' ? Math.sin(now * 3 + k.ph) * 0.5 : 0,
      0,
      1
    );
    gestesJustes.poserEn(z3Piglet, i, r, 0.9 * Math.sin(now * 9 + k.ph));
    z3Piglet.setMatrixAt(i++, _zM);
  }
  z3Piglet.count = i;
  i = 0;
  for (const w of betesDesPays.wps) {
    const t = w.tree;
    if (!t) continue;
    const fl = w.st === 'fly';
    if (w.st === 'gfly' || w.st === 'gback') {
      const k = Math.min(1, w.k),
        d = w.st === 'gfly' ? 1 - k : k,
        alt = Dessin.cime(t) * 0.5 * d + Math.sin(Math.PI * k) * 0.4;
      Dessin.repereEn(w.p, Dessin.tourDeFace(w.p, w.head), Planete.rayonDuSol(w.p) + alt, 1.7, 1.2 - 0.6 * (1 - d) * (1 - d), 0, 0);
      z3Wp.setMatrixAt(i, _zM);
      const a = Math.sin(now * 30) * 0.8;
      Dessin.aile(z3WpL, i, 1, a, 0, false);
      Dessin.aile(z3WpR, i, -1, a, 0, false);
      i++;
      continue;
    }
    if (w.st === 'ant') {
      const c = (now * 0.55 + w.ph) % 1,
        pk = c < 0.7 ? Math.max(0, Math.sin(now * 13)) : -0.25;
      Dessin.repereEn(
        w.p,
        Dessin.tourDeFace(w.p, w.head),
        Planete.rayonDuSol(w.p) + 0.02,
        1.5,
        0.55 + 0.55 * pk,
        0,
        c < 0.7 ? 0 : Math.sin(now * 2) * 0.5
      );
      z3Wp.setMatrixAt(i, _zM);
      _zW.makeScale(0, 0, 0);
      z3WpL.setMatrixAt(i, _zW);
      z3WpR.setMatrixAt(i, _zW);
      i++;
      continue;
    }
    if (fl) {
      const k = Math.min(1, w.k),
        alt = Dessin.cime(t) * 0.5 + Math.sin(Math.PI * k) * 0.5 + Math.abs(Math.sin(k * 14)) * 0.08;
      Dessin.repereEn(w.p, Dessin.tourDeFace(w.p, w.head), Planete.rayonDuSol(w.p) + alt, 1.7, 1.2, 0, 0);
      z3Wp.setMatrixAt(i, _zM);
      const a = Math.sin(k * 14) > 0 ? Math.sin(now * 30) * 0.8 : -0.2;
      Dessin.aile(z3WpL, i, 1, a, 0, false);
      Dessin.aile(z3WpR, i, -1, a, 0, false);
      i++;
      continue;
    }
    const wy = 0.2 * Dessin.hauteurDuTronc(t),
      p = (w.wp = Sphere.decaler(t.p, Dessin.rayonDuTronc(t, wy), w.ang, _zb).clone());
    _zt.copy(t.p).addScaledVector(p, -p.dot(t.p)).normalize();
    w.head.copy(_zt);
    const drum = w.drum > 0 ? Math.max(0, Math.sin(now * 55)) * 0.45 : 0,
      sleep = Horloge.faitNuit(t.p);
    Dessin.repereEn(
      p,
      w.head,
      Planete.rayonDuSol(t.p) + wy + Math.sin(now * 0.3 + w.ph) * 0.02,
      1.4,
      drum + (sleep ? 0.15 : 0),
      0,
      w.drum > 0 ? 0 : Math.sin(Dessin.parPaliers(now * 0.8 + w.ph) * 2.3) * 0.35,
      sleep ? 0.9 : 1
    );
    z3Wp.setMatrixAt(i, _zM);
    _zW.makeScale(0, 0, 0);
    z3WpL.setMatrixAt(i, _zW);
    z3WpR.setMatrixAt(i, _zW);
    i++;
  }
  z3Wp.count = z3WpL.count = z3WpR.count = i;
  i = 0;
  for (const o of betesDesPays.otters) {
    if (o.st === 'dive') continue;
    if (!o.vp) o.vp = o.p.clone();
    else Dessin.suivreLeSol(o.vp, o.p, Math.min(1, rdt * 8));
    const fl = o.st === 'float',
      land = o.st === 'bank' || o.st === 'slide',
      ice = Planete.estGelee(o.vp);
    const r =
      land || ice ? Planete.rayonDuSol(o.vp) + (o.st === 'slide' ? 0.01 : 0) : R - (fl ? 0.01 : 0.028) + Math.sin(now * 2 + o.ph) * 0.006;
    rgSet(z3Otter, i, now * (o.st === 'float' ? 1 : 7) + o.ph, o.st === 'float' ? 0.012 : 0.035, 0, 0);
    Dessin.repereEn(
      o.vp,
      Dessin.tourDeFace(o.vp, o.h),
      r,
      TAILLES.otter,
      o.st === 'slide' ? 0.25 : fl ? 0 : o.st === 'bank' ? -0.2 : -0.08,
      fl ? Math.PI + Math.sin(now * 0.8 + o.ph) * 0.15 : ice ? Math.sin(now * 3) * 0.1 : Math.sin(now * 3 + o.ph) * 0.08,
      fl && o.fish ? Math.sin(now * 6) * 0.15 : 0
    );
    z3Otter.setMatrixAt(i++, _zM);
  }
  z3Otter.count = i;
  i = 0;
  for (const l of betesDesPays.lizards) {
    if (l.st === 'hide') continue;
    if (!l.vp || l.st === 'run' || l.st === 'dart') l.vp = l.p.clone();
    else Dessin.suivreLeSol(l.vp, l.p, Math.min(1, rdt * 10));
    rgSet(z3Liz, i, now * 22, l.moving ? 0.022 : 0.003, 0, 0);
    Dessin.repereEn(
      l.vp,
      Dessin.tourDeFace(l.vp, l.head),
      Planete.rayonDuSol(l.vp) + (l.pu > 0 ? Math.abs(Math.sin(l.pu * 12)) * 0.012 : 0),
      TAILLES.lizard,
      l.st === 'bask' ? -0.2 : 0,
      l.moving ? Math.sin(now * 40) * 0.2 : 0,
      l.st === 'bask' ? Math.sin(Dessin.parPaliers(now * 0.6 + l.ph) * 1.7) * 0.4 : 0
    );
    z3Liz.setMatrixAt(i++, _zM);
  }
  z3Liz.count = i;
  i = 0;
  i = 0;
  z3Print.count = i;
  i = 0;
  for (const p of betesDesPays.puds) {
    const k = p.t / p.life,
      s = p.s * Math.min(1, p.t / 4 + 0.3) * (k > 0.6 ? 1 - ((k - 0.6) / 0.4) * 0.9 : 1);
    _zt.copy(p.p).cross(UP);
    Dessin.repereEn(p.p, _zt.lengthSq() > 1e-6 ? _zt.normalize() : tgFixe(p.p), Planete.rayonDuSol(p.p) + 0.002, s);
    z3Pud.setMatrixAt(i, _zM);
    z3Pud.setColorAt(i, _zc.set(ecosysteme.si === 3 ? '#dff1ff' : '#7fc4ef'));
    i++;
  }
  z3Pud.count = i;
  i = 0;
  for (const d of betesDesPays.digs) {
    const k = d.t / d.life;
    Dessin.repereEn(d.p, Dessin.tourDeFace(d.p, d.h), Planete.rayonDuSol(d.p) + 0.002, k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1);
    z3Dig.setMatrixAt(i, _zM);
    z3Dig.setColorAt(i, _zc.set('#5a4030'));
    i++;
  }
  z3Dig.count = i;
}
function czCtx5(C, vc) {
  const nr = (L, a) => L.some(e => e.p.dot(vc) > Math.cos(a));
  Object.assign(C, {
    boar: nr(betesDesPays.boars, 0.3),
    woodpecker: betesDesPays.wps.some(w => w.tree && w.tree.p.dot(vc) > Math.cos(0.25) && !Horloge.faitNuit(w.tree.p)),
    otter: nr(
      betesDesPays.otters.filter(o => o.st !== 'dive'),
      0.3
    ),
    lizard: nr(
      betesDesPays.lizards.filter(l => l.st !== 'hide'),
      0.25
    ),
    vole: nr(
      betesDesPays.voles.filter(v => v.st !== 'hide' && !v.sub),
      0.22
    ),
    owl: C.owl || betes.owls.some(o => o.p.dot(vc) > Math.cos(0.3) && Horloge.faitNuit(o.p)),
    camelK: contemplation.walkers.some(e => e.kind === 'camel' && e.st === 'rest' && e.p.dot(vc) > Math.cos(0.3))
  });
  if (C.camelK) Carnet.inscrire('s_kneel');
  orages.contexteVoisin(C, vc);
}
function czPOIs5(L) {
  orages.signaler(L);
  for (const S of betesDesPays.boars) L.push({ k: 'boar', p: S.p, d: 15, w: { charge: 8, wallow: 6, root: 2.5, sleep: 0.5 }[S.st] || 1.8 });
  for (const w of betesDesPays.wps) if (w.tree) L.push({ k: 'woodpecker', p: w.p, d: 14.5, w: w.drum > 0 ? 2.5 : 1 });
  for (const o of betesDesPays.otters)
    L.push({ k: 'otter', p: o.p, d: 14.5, w: o.st === 'bank' || o.st === 'slide' ? 7 : o.fish ? 4 : 1.6 });
  for (const l of betesDesPays.lizards) if (l.st !== 'hide') L.push({ k: 'lizard', p: l.p, d: 14, w: 1.2 });
  for (const o of betes.owls)
    if (o.st === 'perch' && Horloge.faitNuit(o.p))
      L.push({ k: 'owl', p: o.p, d: 14.5, w: o.look ? 8 : o.hoot > 0 || o.reply > 0 ? 5 : o.eat > 0 ? 4 : 1.2 });
    else if (o.st === 'swoop' || o.st === 'pounce') L.push({ k: 'owl', p: o.p, d: 14.5, w: 12 });
  for (const f of betes.foxes) if (f.st === 'stalk' || f.st === 'listen' || f.mouse) L.push({ k: 'fox', p: f.p, d: 14.5, w: 7 });
  for (const v of betesDesPays.voles) if (v.st === 'out' || v.st === 'up') L.push({ k: 'vole', p: v.p, d: 14, w: 0.7 });
  for (const e of [...contemplation.walkers, ...betes.flock])
    if (e.z3 && e.z3.on && e.z3.lead) L.push({ k: e.z3.k, p: e.p, d: 15, w: e.z3.k === 'drink' ? 4.5 : 3.5 });
  for (const b of betes.bears) if (b.st === 'scratch') L.push({ k: 'scratch', p: b.p, d: 14.5, w: 6 });
  for (const k of corbeaux) if (k.cz && k.cz.job === 'bath' && k.cz.on) L.push({ k: 'bath', p: k.p, d: 14, w: 5 });
}
function czLook5() {
  const OST = {
    swim: 'Une loutre nage, le nez hors de l’eau',
    float: 'Une loutre flotte sur le dos',
    bank: 'Une loutre remonte la berge… pour mieux redescendre',
    slide: 'Une loutre fait du toboggan !'
  };
  return [
    ...betesDesPays.boars.map(S => ({
      k: 'boar',
      p: S.p,
      t:
        {
          root: ecosysteme.si === 2 ? 'Une laie cherche des glands' : 'Une laie retourne la terre',
          wallow: 'Une laie se roule dans la boue, ravie',
          charge: 'La laie charge : on ne touche pas à ses petits !',
          sleep: 'Une laie dort, ses petits contre elle'
        }[S.st] || 'Une laie et ses marcassins'
    })),
    ...betesDesPays.kids.map(k => ({
      k: 'boar',
      p: k.p,
      t: k.st === 'sleep' ? 'Un marcassin dort, en pyjama rayé' : 'Un marcassin, en pyjama rayé'
    })),
    ...betesDesPays.wps
      .filter(w => w.tree)
      .map(w => ({
        k: 'woodpecker',
        p: w.p,
        t:
          w.st === 'ant'
            ? 'Le pic vert pioche dans la fourmilière'
            : w.st === 'gfly'
              ? 'Le pic vert a repéré une fourmilière'
              : w.st === 'fly'
                ? 'Un pic vert vole en festons'
                : w.drum > 0
                  ? 'Un pic vert tambourine'
                  : 'Un pic vert colle son oreille à l’écorce'
      })),
    ...betesDesPays.otters
      .filter(o => o.st !== 'dive')
      .map(o => ({
        k: 'otter',
        p: o.p,
        t: o.fish
          ? 'Une loutre déguste son poisson, sur le dos'
          : Planete.estGelee(o.p)
            ? 'Une loutre glisse sur la glace'
            : OST[o.st] || 'Une loutre'
      })),
    ...betesDesPays.voles
      .filter(v => v.st !== 'hide' && !v.sub)
      .map(v => ({
        k: 'vole',
        p: v.p,
        t:
          v.st === 'up'
            ? 'Un mulot se dresse, aux aguets'
            : v.st === 'flee'
              ? 'Un mulot file à son trou !'
              : 'Un mulot grignote des graines'
      })),
    ...betesDesPays.lizards
      .filter(l => l.st !== 'hide')
      .map(l => ({ k: 'lizard', p: l.p, t: l.st === 'bask' ? 'Un lézard prend le soleil' : 'Un lézard file' })),
    ...[...contemplation.walkers, ...betes.flock]
      .filter(e => e.z3 && e.z3.on)
      .map(e => ({
        k: e.kind || 'sheep',
        p: e.p,
        t: { drink: 'Il boit, tranquille', shelter: 'Il attend sous l’arbre que la pluie passe', shade: 'Il fait la sieste à l’ombre' }[
          e.z3.k
        ]
      })),
    ...reveries.raconter()
  ];
}

/* haïkus : trois lignes, une respiration */
HAIKUS.push(
  ['*', 'Sur la planète ronde\nchaque chose à sa place —\nmême le silence'],
  ['*', 'Un souffle passe\nl’herbe s’incline, se relève\nrien n’est arrivé'],
  ['*', 'Petit monde bleu\nqui tourne sans y penser —\nmoi, je le regarde'],
  ['spring', 'Bourgeon qui hésite —\nle vent du matin lui dit\n« vas-y, c’est le moment »'],
  ['spring', 'Pluie de printemps\nles agneaux secouent la tête\npuis broutent encore'],
  ['spring', 'Pétales au vent\nils ne savent pas où ils vont\net c’est bien ainsi'],
  ['summer', 'Midi de l’été\nmême l’ombre de l’arbre\nfait la sieste'],
  ['summer', 'Chaleur sur les pierres —\nle lézard et le soleil\nse regardent'],
  ['summer', 'Soir d’été\nles grillons accordent\nla nuit qui vient'],
  ['autumn', 'Vent d’automne\nune feuille rousse s’envole —\nle bois la regarde partir'],
  ['autumn', 'Les glands tombent\nla laie lève le groin\nmerci, le chêne'],
  ['autumn', 'Brume d’octobre\nla forêt range ses couleurs\npour l’an prochain'],
  ['winter', 'Neige sur la neige\nle renard pose ses pas\ndans ses propres pas'],
  ['winter', 'Matin de givre\nle souffle du troupeau\nmonte en petits nuages'],
  ['winter', 'Nuit d’hiver\nles étoiles plus proches\nse réchauffent ensemble'],
  ['nuit', 'Lune ronde\nla chouette tourne la tête —\nla nuit tourne aussi'],
  ['nuit', 'Dans le noir\nun hululement doux\nla forêt respire'],
  ['aube', 'Première lueur\nle coq n’existe pas ici —\nle merle s’en charge'],
  ['crep', 'Crépuscule\nles mulots sortent\nles ombres s’allongent'],
  ['sea', 'Vagues sur le sable\nla mer écrit, efface,\nrecommence'],
  ['sea', 'Au large\nune baleine soupire —\nl’océan l’écoute'],
  ['desert', 'Dunes immobiles\nmême le vent marche ici\nà pas de dromadaire'],
  ['mountain', 'Sur la montagne\nles nuages s’accrochent\nle temps de souffler'],
  ['forest', 'Sous les grands arbres\nun pic vert frappe trois fois —\nquelqu’un ouvre ?'],
  ['rain', 'Averse soudaine\nles corbeaux se secouent\nles flaques sourient'],
  ['rain', 'Gouttes sur la mer\nmille petits cercles\nqui ne se gênent pas'],
  ['snow', 'Flocons lents\nils hésitent avant de\nse poser sur l’herbe'],
  ['wind', 'Le vent se lève\nl’herbe court sans bouger\nles nuages filent'],
  ['wind', 'Rafale —\nles arbres disent oui\ntous en même temps'],
  ['wind', 'Le vent ne se voit pas\nmais regarde les nuages :\nils lui obéissent'],
  ['wind', 'Un coup de vent\nemporte les pétales\net le bruit du monde'],
  ['gust', 'Une rafale passe\nles moutons ferment les yeux\npuis broutent encore'],
  ['gust', 'Souffle soudain\nla chouette gonfle ses plumes\net reste digne'],
  ['orageStart', 'Le ciel s’assombrit\nles cerfs lèvent la tête —\nl’orage arrive'],
  ['orage', 'Éclair, puis silence\non compte un, deux, trois —\nle tonnerre roule'],
  ['orage', 'L’orage gronde\nles moutons se serrent\nle ciel se vide'],
  ['thunder', 'Un éclair blanc\npendant un instant le monde\nretient son souffle'],
  ['thunder', 'Le tonnerre roule\nsur les collines lointaines —\nla pluie suit'],
  ['orageEnd', 'L’orage s’éloigne\nl’herbe mouillée brille —\nun merle reprend'],
  ['blizzardStart', 'Le blizzard se lève\nles traces s’effacent\nl’une après l’autre'],
  ['blizzard', 'Tempête de neige\nles bêtes sous les sapins\nattendent, patientes'],
  ['blizzard', 'Tout est blanc\nle ciel et la terre\nont la même couleur'],
  ['blizzardEnd', 'Le blizzard s’apaise\nun cerf sort du bois\nla neige est neuve'],
  ['sableStart', 'Le désert se lève\nun mur ocre avance —\nles dromadaires s’agenouillent'],
  ['sable', 'Tempête de sable\nle dromadaire ferme les yeux\nil a vu pire'],
  ['sable', 'Grains qui sifflent\nle lézard sous sa pierre\nattend que ça passe'],
  ['sableEnd', 'Le sable retombe\nles dunes ont changé de place —\npersonne ne s’en plaint'],
  ['tourbillonStart', 'Un tourbillon danse\nil ramasse la poussière\net la fait tourner'],
  ['tourbillon', 'Petite tornade\nles feuilles montent en spirale\npuis redescendent'],
  ['tourbillonEnd', 'Le tourbillon s’éteint\nles feuilles retombent\nun peu plus loin'],
  ['owl', 'Yeux ronds dans le noir\nla chouette ne dit rien —\nelle écoute tout'],
  ['eagle', 'Très haut, un aigle\nses ailes ne bougent pas\nle ciel le porte'],
  ['eaglefish', 'Un éclat d’argent\nl’aigle remonte —\nla rivière compte ses poissons'],
  ['vole', 'Petit mulot\ndressé sur ses pattes —\nle monde est si grand'],
  ['foxmouse', 'Le renard écoute\nla neige parle tout bas\nhop ! il plonge'],
  ['deer', 'Les cerfs au matin\nla rosée sur leurs dos\nbrille un instant'],
  ['sheep', 'Le troupeau broute\nchaque brin d’herbe\nest une petite fête'],
  ['camel', 'Dromadaire lent\nil porte sa bosse\ncomme un souvenir'],
  ['whale', 'Souffle de baleine\nun nuage sort de la mer\npuis s’en va'],
  ['aurora', 'Aurore du sud\nle ciel danse en silence\nles manchots regardent']
);
