/* ================= Les petites familles =================
   Les jeunes regardent, essaient, ratent, recommencent. Chacun garde un petit apprentissage (app, de 0 à 1) qui monte à chaque essai. */
class Oisillon extends Animal {
  prendreSonVol(q, y, du, arc) {
    this.st = 'vole';
    this.a = this.p.clone();
    this.b = q.clone();
    this.ya = this.y;
    this.yb = y;
    this.u = 0;
    this.du = du;
    this.arc = arc;
  }
}
class PetitesFamilles {
  st = {};
  O = [];
  on = 0;
  an = -1;

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  vivreOurse(dt) {
    const m = betes.bears.find(b => !b.mere);
    if (!m) return;
    const c = betes.bears.find(b => b.mere);
    if (
      !c &&
      ecosysteme.si === 0 &&
      ecosysteme.f > 0.05 &&
      ecosysteme.f < 0.6 &&
      this.an !== ecosysteme.year &&
      m.st !== 'sleep' &&
      !m.ea
    ) {
      const q = Sphere.autourDe(m.p, 0.035, Planete.convientAuxCerfs, 12);
      if (!q) return;
      this.an = ecosysteme.year;
      betes.bears.push(
        new Ours({
          p: q,
          head: m.head.clone(),
          hc: m.hc,
          st: 'walk',
          t: 0,
          sc: TAILLES.bear * 0.42,
          ph: rnd(0, 9),
          up: 0,
          mere: m,
          app: 0,
          an: ecosysteme.year,
          hcd: 1e9
        })
      );
      this.noter('ourson', q);
    }
  }

  vivreNids(dt) {
    for (const n of alliances.N)
      if (n.st === 'petits' && !n.cou && !n.env && n.t > 70 && !Horloge.faitNuit(n.p) && !Planete.pleut(n.p)) {
        n.env = 1;
        for (let i = 0; i < Math.min(carnetDeFamille.oisillons, n.n) && this.O.length < 6; i++)
          this.O.push(
            new Oisillon({
              n,
              m: n.m,
              tr: n.tr,
              p: n.p.clone(),
              h: Sphere.capAuHasard(n.p),
              y: 0,
              st: 'dedans',
              t: 1 + i * 7,
              ph: rnd(0, 9),
              app: 0.15 * i,
              k: 1,
              fl: 0,
              id: i
            })
          );
      }
    for (const o of this.O) {
      o.t -= dt;
      o.moving = 0;
      const yn = Planete.rayonDuSol(o.tr.p) + Dessin.cime(o.tr) - 0.005;
      if (o.tr.dead && ['dedans', 'bord'].includes(o.st)) {
        o.x = 1;
        continue;
      }
      if (o.st === 'dedans') {
        if (o.t <= 0) {
          o.st = 'bord';
          o.t = rnd(3.2, 4.6);
          o.n.n = Math.max(0, o.n.n - 1);
          o.p.copy(Sphere.decaler(o.n.p, 0.0075, rnd(0, TAU), _va));
          o.h
            .copy(_va)
            .sub(o.n.p)
            .addScaledVector(o.p, -o.p.dot(_vb.copy(_va).sub(o.n.p)))
            .normalize();
          o.y = yn;
        }
        continue;
      }
      if (o.st === 'bord') {
        o.y = yn;
        o.fl = o.t < 2.4 ? 1 : Math.sin(o.t * 2) > 0.3 ? 1 : 0;
        if (o.t <= 0) {
          const q = Sphere.autourDe(o.tr.p, 0.07, Planete.convientAuxFleurs, 14) || Sphere.decaler(o.tr.p, 0.05, rnd(0, TAU), new V3());
          o.prendreSonVol(q, Planete.rayonDuSol(q), 1.7, 0);
          o.nx = 'sol';
          this.noter('bordnid', o.p);
          Sons.bruit('pepie', o.p);
        }
        continue;
      }
      if (o.st === 'vole') {
        o.fl = 1;
        o.u = Math.min(1, o.u + dt / o.du);
        const u = o.u * o.u * (3 - 2 * o.u);
        o.p.copy(o.a).lerp(o.b, u).normalize();
        _va
          .copy(o.b)
          .sub(o.a)
          .addScaledVector(o.p, -o.p.dot(_vb.copy(o.b).sub(o.a)));
        if (_va.lengthSq() > 1e-9) o.h.copy(_va.normalize());
        o.y = o.ya + (o.yb - o.ya) * u + o.arc * Math.sin(Math.PI * o.u) + 0.02 * Math.sin(o.u * 25 + o.ph) * Math.sin(Math.PI * o.u);
        if (o.u >= 1) {
          o.st = o.nx;
          o.t = o.nx === 'sol' ? rnd(3.5, 6) : 5;
          if (o.nx === 'sol') {
            pfPoudre(o.p);
            if (o.rate) this.noter('volrate', o.p);
          } else this.noter('premiervol', o.p);
        }
        continue;
      }
      if (o.st === 'sol') {
        o.fl = o.t < 1 ? 1 : 0;
        o.y = Planete.rayonDuSol(o.p);
        if (o.m && o.m.st === 'sol' && Math.random() < dt * 0.3) Sons.bruit('pepie', o.p);
        o.ho = (o.ho ?? 1) - dt;
        if (o.ho <= 0) {
          o.ho = rnd(0.7, 1.6);
          o.hk = 1;
          const q = Sphere.autourDe(o.p, 0.008, Planete.convientAuxFleurs, 5);
          if (q) {
            o.q = q;
            Animal.orienter(o, q, 1);
          }
        }
        if (o.hk > 0) {
          o.hk = Math.max(0, o.hk - dt * 4);
          if (o.q) o.p.lerp(o.q, Math.min(1, dt * 6)).normalize();
          o.y += 0.028 * Math.sin(Math.PI * o.hk);
        }
        if (Horloge.faitNuit(o.p)) {
          o.app = 1;
          o.t = Math.min(o.t, 0.1);
        }
        if (o.t <= 0) {
          const t = Sphere.plusProche(arbres, o.p, 0.3, t => !t.dead && t.amt >= 1 && !t.sap);
          if (!t) {
            o.x = 1;
            continue;
          }
          if (carnetDeFamille.reussir(o) || o.app >= 0.95) {
            o.rate = 0;
            o.prendreSonVol(
              Sphere.decaler(t.p, 0.006 * (o.id + 1), o.id * 2.1, new V3()),
              Planete.rayonDuSol(t.p) + Dessin.cime(t) - 0.012,
              2.6,
              0.25
            );
            o.nx = 'perche';
          } else {
            const q = Sphere.autourDe(o.p, 0.035, Planete.convientAuxFleurs, 10) || o.p.clone();
            o.rate = 1;
            o.prendreSonVol(q, Planete.rayonDuSol(q), 1.25, 0.34 + 0.3 * o.app);
            o.nx = 'sol';
          }
        }
        continue;
      }
      if (o.st === 'perche') {
        o.fl = 0;
        if (o.t <= 0) {
          o.k -= dt * 0.8;
          if (o.k <= 0) o.x = 1;
        }
      }
    }
    if (this.O.some(o => o.x)) this.O = this.O.filter(o => !o.x);
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    for (const f of pfKits()) L.push({ k: 'fox', p: f.p, d: 13, w: 9 });
    for (const e of pfFaons()) L.push({ k: 'deer', p: e.p, d: 13, w: e.nais !== undefined ? 34 : e.cap > 0 ? 14 : 4 });
    for (const w of betes.wolves) if (w.pup && (w.pj || w.hu > 0)) L.push({ k: 'wolf', p: w.p, d: 13, w: 13 });
    const c = betes.bears.find(b => b.mere);
    if (c && c.st !== 'sleep') L.push({ k: 'bear', p: c.p, d: 13.4, w: c.im ? 14 : 7 });
    const o = this.O.find(o => o.st !== 'dedans');
    if (o) L.push({ k: 'nid', p: o.p, d: 12.6, w: 22 });
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    for (const f of pfKits())
      L.push({
        k: 'fox',
        p: f.p,
        o: f,
        t:
          f.st === 'roule'
            ? 'Raté ! Le renardeau roule dans l’herbe'
            : f.st === 'pounce'
              ? 'Le renardeau copie le bond de sa mère'
              : f.st === 'sleep'
                ? 'Le renardeau dort contre sa mère'
                : f.app > 0.6
                  ? 'Un renardeau presque chasseur'
                  : 'Un renardeau regarde comment on fait'
      });
    for (const e of pfFaons())
      L.push({
        k: 'deer',
        p: e.p,
        o: e,
        t:
          e.nais !== undefined
            ? e.nais < 14
              ? 'Un faon vient de naître. Il essaie de se lever'
              : 'Le faon tient debout, il tremble encore'
            : e.cap > 0
              ? 'Le faon fait des cabrioles autour de sa mère'
              : 'Un faon tacheté, jamais loin de la biche'
      });
    for (const w of betes.wolves)
      if (w.pup) {
        if (w.pj) L.push({ k: 'wolf', p: w.p, o: w, t: 'Un louveteau chasse… la queue d’un grand' });
        else if (betes.pack && betes.pack.st === 'howl')
          L.push({
            k: 'wolf',
            p: w.p,
            o: w,
            t: w.app > 0.6 ? 'Le louveteau hurle presque juste' : 'Le louveteau essaie de hurler. Ça couine'
          });
      }
    for (const b of betes.bears)
      if (b.mere)
        L.push({
          k: 'bear',
          p: b.p,
          o: b,
          t:
            b.st === 'roule'
              ? 'L’ourson a perdu l’équilibre'
              : b.im === 'fish'
                ? 'L’ourson pêche comme maman, sans poisson'
                : b.im === 'scratch'
                  ? 'L’ourson se gratte le dos, lui aussi'
                  : b.st === 'sleep'
                    ? 'L’ourson dort contre l’ourse'
                    : 'Un ourson trottine derrière sa mère'
        });
    for (const o of this.O)
      if (o.st !== 'dedans')
        L.push({
          k: 'nid',
          p: o.p,
          t:
            o.st === 'bord'
              ? 'Un oisillon au bord du nid. C’est haut'
              : o.st === 'vole'
                ? 'Premier vol, un peu de travers'
                : o.st === 'perche'
                  ? 'Il a réussi ! Il n’en revient pas'
                  : 'Un oisillon au sol, il reprend son souffle'
        });
  }
}
const petitesFamilles = new PetitesFamilles();
class CarnetDeFamille {
  oisillons = 3;
  bas = 0.12;
  pente = 0.75;
  pas = 0.11;

  reussir(e) {
    const ok = Math.random() < this.bas + this.pente * (e.app || 0);
    e.app = Math.min(1, (e.app || 0) + this.pas);
    return ok;
  }
}
const carnetDeFamille = new CarnetDeFamille();

const pfTour = (e, p, dt, v = 3) => Animal.orienter(e, p, Math.min(1, dt * v));
/* la culbute : un tour complet autour du ventre */

function pfPoudre(p) {
  lancerGerbe(
    0,
    p,
    ecosysteme.si === 3 ? ['#ffffff', '#eaf4ff'] : ecosysteme.si === 2 ? ['#e0892e', '#c9562a', '#f2c14e'] : ['#8fbf5a', '#6f5a40'],
    6,
    0.4,
    1,
    0.7,
    0.045,
    3
  );
}
/* ----- le renardeau : il copie le bond de sa mère, d'abord très mal ----- */

/* ----- le faon : trois essais pour tenir debout ----- */
const PFF = [
  [0, 1],
  [3.6, 1],
  [4.3, 0.3],
  [4.9, 0.42],
  [5.3, 1],
  [7.4, 1],
  [8.2, 0.12],
  [9, 0.3],
  [9.5, 1],
  [11.4, 1],
  [12.6, 0.1],
  [14, 0],
  [99, 0]
];
const pfPli = t => {
  let i = 0;
  while (PFF[i + 1][0] < t) i++;
  const [a, b] = PFF[i],
    [c, d] = PFF[i + 1];
  return b + (d - b) * clamp((t - a) / (c - a), 0, 1);
};

const _pfT = new V3();
/* ----- les louveteaux : la queue de papa, et le premier hurlement ----- */

/* ----- l'ourson : tout comme maman, avec un temps de retard ----- */

/* ----- la première plongée des canetons, l'un après l'autre ----- */
function pfCane(fam, dt) {
  if (fam.kind !== 'duck' || ecosysteme.si > 1) return;
  const m = fam.mom;
  if (m.dip > 1.85 && !(fam.pc > 0)) {
    fam.pc = 6;
    fam.kids.forEach((k, i) => {
      k.dd = 0.7 + i * 0.38;
    });
  }
  fam.pc = Math.max(0, (fam.pc || 0) - dt);
  for (const k of fam.kids) {
    k.dip = Math.max(0, (k.dip || 0) - dt);
    if (k.dd > 0 && (k.dd -= dt) <= 0) {
      k.dip = 1.4;
      k.rt = carnetDeFamille.reussir(k) ? 0 : 1;
      lancerParticule(2, k.p.clone().multiplyScalar(R + 0.01), k.p, 0, 0, 0.8, 0.07, '#fff');
      if (k === fam.kids[fam.kids.length - 1]) petitesFamilles.noter('canecole', k.p);
    }
  }
}

/* ----- le premier vol des oisillons ----- */
const pfOiM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 9, 7), '#a5764a', Forme.placeSimple(0, 0.036, 0, 0.92, 0.95, 1.15)],
      [Forme.sphere(0.02, 8, 6), '#dcb98c', Forme.placeSimple(0, 0.034, 0.012, 0.9, 0.95, 0.9)],
      [Forme.sphere(0.0185, 9, 7), '#8f6540', Forme.placeSimple(0, 0.068, 0.017)],
      [Forme.sphere(0.007, 5, 4), '#c89f74', Forme.placeSimple(0.006, 0.087, 0.01)],
      [Forme.sphere(0.006, 5, 4), '#c89f74', Forme.placeSimple(-0.006, 0.085, 0.014)],
      [Forme.cone(0.0075, 0.02, 5), '#ffb02e', Forme.placeSimple(0, 0.066, 0.042, 1, 1, 0.8, Math.PI / 2)],
      [Forme.sphere(0.0042, 5, 4), '#111111', Forme.placeSimple(0.012, 0.073, 0.028)],
      [Forme.sphere(0.0042, 5, 4), '#111111', Forme.placeSimple(-0.012, 0.073, 0.028)],
      [Forme.boite(0.016, 0.004, 0.026), '#6e4c30', Forme.placeSimple(0, 0.038, -0.034, 1, 1, 1, -0.35)],
      [Forme.cylindre(0.0022, 0.0022, 0.018, 4), '#e0912e', Forme.placeSimple(0.009, 0.008, 0)],
      [Forme.cylindre(0.0022, 0.0022, 0.018, 4), '#e0912e', Forme.placeSimple(-0.009, 0.008, 0)]
    ]),
    6,
    0.006
  ),
  pfOiL = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.boite(0.036, 0.005, 0.026), '#7d5738', Forme.placeSimple(0.032, 0, 0)]]),
    6,
    0.004
  ),
  pfOiR = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.boite(0.036, 0.005, 0.026), '#7d5738', Forme.placeSimple(-0.032, 0, 0)]]),
    6,
    0.004
  );

function pfReset() {
  petitesFamilles.st = {};
  petitesFamilles.O = [];
  petitesFamilles.an = -1;
  petitesFamilles.on = 1;
  for (const m of [pfOiM, pfOiL, pfOiR]) m.count = 0;
}
function pfSim(dt) {
  if (!petitesFamilles.on || relief.play) return;
  if (betes.bears.some(b => b.fini)) betes.bears = betes.bears.filter(b => !b.fini);
  petitesFamilles.vivreOurse(dt);
  if (alliances.on) petitesFamilles.vivreNids(dt);
  const chante = betes.pack && betes.pack.st === 'howl';
  for (const w of betes.wolves) {
    if (w.agT > 0) w.agT -= dt;
    if (!chante) w.hu = 0;
  }
}
function pfFrame(rdt, now) {
  let i = 0;
  if (petitesFamilles.on && !relief.play)
    for (const o of petitesFamilles.O) {
      if (o.st === 'dedans' || i >= 6 || o.p.dot(contemplation.vc) < 0.7 || Regard.estCache(o.p)) continue;
      o.yv = o.yv === undefined ? o.y : o.yv + (o.y - o.yv) * Math.min(1, rdt * 20);
      o.fv = (o.fv || 0) + (o.fl - (o.fv || 0)) * Math.min(1, rdt * 9);
      const v = o.st === 'vole';
      _tilt = _roul = 0;
      Dessin.repereEn(
        o.p,
        Dessin.tourDeFace(o.p, o.h),
        o.yv,
        1.5 * o.k,
        v ? 0.12 + 0.3 * Math.sin(now * 9 + o.ph) * (1 - o.app) : o.fv * -0.12,
        v ? 0.3 * (1 - 0.7 * o.app) * Math.sin(now * 7 + o.ph) : 0,
        v ? 0 : 0.5 * Math.sin(Dessin.parPaliers(now * 0.7 + o.ph) * 2.3)
      );
      pfOiM.setMatrixAt(i, _zM);
      const a = o.fv * (0.15 + 1.05 * Math.sin(now * 31 + o.ph)) - (1 - o.fv) * 1.25;
      Dessin.aile(pfOiL, i, 1, a, 0.046, false);
      Dessin.aile(pfOiR, i, -1, a, 0.046, false);
      i++;
    }
  for (const m of [pfOiM, pfOiL, pfOiR]) {
    m.count = i;
    m.instanceMatrix.needsUpdate = true;
  }
}
/* ce qu'on lit en les touchant, et où la balade s'arrête */
const pfKits = () => betes.foxes.filter(f => f.mom),
  pfFaons = () => contemplation.walkers.filter(e => e.fa && e.mom);
