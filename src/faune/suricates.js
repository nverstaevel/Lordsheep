/* ================= Les suricates : qui monte la garde ? (Clutton-Brock, Bednekoff) =================
   Pas de tour de rôle ni de chef. Chacun suit deux règles : quand j'ai le ventre plein et que personne ne veille, je monte ; quand j'ai faim, je descends.
   La relève en découle. Avec une sentinelle qui voit loin, les autres creusent tranquilles ; sans elle, chacun lève la tête sans arrêt. */

class Sentinelles {
  n = SUR_TELEPHONE ? 7 : 9;
  petits = 2;
  faim = 110;
  trouve = 0.15;
  garde = 0.9;
  assez = 0.42;
  voit = 0.2;
  seul = 0.085;
  tour = 48;

  menace(C) {
    const R0 = C.guard && C.guard.st === 'guard' ? this.voit : this.seul,
      E = betes.eagle;
    if (
      E &&
      E.alt > 0.25 &&
      ['soar', 'dive', 'climb', 'fish'].includes(E.st) &&
      E.p.dot(C.f) > Math.cos(E.prey && E.prey.suri ? R0 * 1.6 : R0 * 0.8)
    )
      return { p: E.p, k: 'e' };
    for (const x of [...betes.foxes.filter(f => f.st !== 'sleep'), ...betes.wolves.filter(w => w.moving)])
      if (x.p.dot(C.f) > Math.cos(R0)) return { p: x.p, k: 'f' };
    for (const t of vieDesSuricates.taps) if (t.p.dot(C.f) > Math.cos(0.12)) return { p: t.p, k: 't' };
    return null;
  }
}
const sentinelles = new Sentinelles();
class VieDesSuricates {
  C = null;
  taps = [];
  st = { relief: 0, alarm: 0, guarded: 0, day: 0, up0: 0, up1: 0, dig0: 0, dig1: 0, turns: [] };

  alarme(C, th) {
    C.al = rnd(7, 11);
    C.last = th.k;
    this.st.alarm++;
    const g = C.guard && C.guard.st === 'guard';
    for (const s of C.S)
      if (s.st !== 'in') {
        let h = null,
          bd = -1;
        for (const o of C.holes) {
          const d = o.p.dot(s.p);
          if (d > bd) {
            bd = d;
            h = o;
          }
        }
        s.hole = h;
        s.wait = s === C.guard ? 0.9 : rnd(0, 0.25);
        s.st = 'run';
        s.dig = 0;
      }
    C.guard = null;
    if (savaneEtLagune.on) savaneEtLagune.alerter(th);
    Sons.bruit('surialarm', C.p);
    contemplation.evenement('surialarm', C.p);
    Carnet.remarquer('surialarm', C.p);
    /* l'alarme profite aux voisins : le lézard ne regarde pas le ciel, il écoute les suricates */
    let n = 0;
    for (const l of betesDesPays.lizards)
      if (['bask', 'dart'].includes(l.st) && l.p.dot(C.p) > Math.cos(0.3)) {
        l.st = 'run';
        n++;
      }
    if (n && g) {
      contemplation.evenement('surilisten', C.p);
      Carnet.remarquer('surilisten', C.p);
    }
  }
}
var vieDesSuricates = new VieDesSuricates();
const SUA = '#c9a06a',
  SUB = '#efdcb4',
  SUD = '#4a3420';
const suHead = (y, z) => [
  [Forme.sphere(0.026, 8, 6), SUA, Forme.placeSimple(0, y, z, 1, 0.95, 1.1)],
  [Forme.cone(0.014, 0.034, 6), SUB, Forme.placeSimple(0, y - 0.006, z + 0.032, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.0065, 5, 4), '#1a1210', Forme.placeSimple(0, y - 0.004, z + 0.05)],
  [Forme.sphere(0.0095, 6, 5), SUD, Forme.placeSimple(0.0125, y + 0.005, z + 0.017)],
  [Forme.sphere(0.0095, 6, 5), SUD, Forme.placeSimple(-0.0125, y + 0.005, z + 0.017)],
  [Forme.sphere(0.0045, 5, 4), '#ffffff', Forme.placeSimple(0.014, y + 0.008, z + 0.025)],
  [Forme.sphere(0.0045, 5, 4), '#ffffff', Forme.placeSimple(-0.014, y + 0.008, z + 0.025)],
  [Forme.sphere(0.009, 6, 4), SUD, Forme.placeSimple(0.023, y + 0.008, z - 0.006, 0.5, 1, 1)],
  [Forme.sphere(0.009, 6, 4), SUD, Forme.placeSimple(-0.023, y + 0.008, z - 0.006, 0.5, 1, 1)]
];
const zsUpM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.03, 8, 7), SUA, Forme.placeSimple(0, 0.07, 0, 0.92, 2, 0.9)],
    [Forme.sphere(0.024, 8, 6), SUB, Forme.placeSimple(0, 0.07, 0.011, 0.85, 2, 0.75)],
    [Forme.cylindre(0.009, 0.011, 0.05, 5), SUA, Forme.placeSimple(0.013, 0.022, 0.004)],
    [Forme.cylindre(0.009, 0.011, 0.05, 5), SUA, Forme.placeSimple(-0.013, 0.022, 0.004)],
    [Forme.boite(0.014, 0.008, 0.03), SUD, Forme.placeSimple(0.013, 0.004, 0.012)],
    [Forme.boite(0.014, 0.008, 0.03), SUD, Forme.placeSimple(-0.013, 0.004, 0.012)],
    [Forme.cylindre(0.0055, 0.0065, 0.045, 5), SUB, Forme.placeSimple(0.017, 0.082, 0.024, 1, 1, 1, 0.5)],
    [Forme.cylindre(0.0055, 0.0065, 0.045, 5), SUB, Forme.placeSimple(-0.017, 0.082, 0.024, 1, 1, 1, 0.5)],
    [Forme.cylindre(0.004, 0.008, 0.1, 5), SUA, Forme.placeSimple(0, 0.022, -0.045, 1, 1, 1, 1.15)],
    [Forme.sphere(0.007, 5, 4), SUD, Forme.placeSimple(0, 0.003, -0.092)],
    ...suHead(0.145, 0.006)
  ]),
  sentinelles.n + sentinelles.petits + 3,
  0.005
);
const zsFourM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.03, 8, 7), SUA, Forme.placeSimple(0, 0.045, -0.012, 0.92, 0.9, 1.75)],
    [Forme.sphere(0.024, 7, 5), SUB, Forme.placeSimple(0, 0.036, -0.006, 0.85, 0.8, 1.6)],
    [Forme.boite(0.05, 0.006, 0.008), '#9a7446', Forme.placeSimple(0, 0.068, -0.03)],
    [Forme.boite(0.048, 0.006, 0.008), '#9a7446', Forme.placeSimple(0, 0.071, -0.012)],
    [Forme.cylindre(0.007, 0.008, 0.04, 5), SUA, Forme.placeSimple(0.016, 0.02, 0.02)],
    [Forme.cylindre(0.007, 0.008, 0.04, 5), SUA, Forme.placeSimple(-0.016, 0.02, 0.02)],
    [Forme.cylindre(0.008, 0.009, 0.04, 5), SUA, Forme.placeSimple(0.016, 0.02, -0.042)],
    [Forme.cylindre(0.008, 0.009, 0.04, 5), SUA, Forme.placeSimple(-0.016, 0.02, -0.042)],
    [Forme.cylindre(0.004, 0.008, 0.1, 5), SUA, Forme.placeSimple(0, 0.058, -0.1, 1, 1, 1, 1.9)],
    [Forme.sphere(0.007, 5, 4), SUD, Forme.placeSimple(0, 0.074, -0.147)],
    ...suHead(0.068, 0.042)
  ]),
  sentinelles.n + sentinelles.petits + 3,
  0.005
);
const zsHole = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.1, 12, 6), '#d9b06a', Forme.placeSimple(0, 0, 0, 1, 0.42, 1)],
    [Forme.sphere(0.05, 10, 6), '#c89a55', Forme.placeSimple(0.055, 0.012, -0.045, 1, 0.5, 1)],
    [Forme.sphere(0.036, 10, 6), '#2a1a0e', Forme.placeSimple(0, 0.017, 0.072, 1, 0.72, 0.55, -0.5)]
  ]),
  6,
  0.006
);
const zsPerch = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.05, 0.1, 0.13, 7), '#b98f58', Forme.placeSimple(0, 0.06, 0)],
      [Forme.cylindre(0.032, 0.055, 0.13, 7), '#a87d49', Forme.placeSimple(0.008, 0.18, 0.004, 1, 1, 1, 0.06)],
      [Forme.cylindre(0.03, 0.034, 0.03, 7), '#c39a62', Forme.placeSimple(0.012, 0.255, 0.008)],
      [Forme.cylindre(0.022, 0.04, 0.09, 6), '#b08550', Forme.placeSimple(-0.06, 0.05, 0.03)]
    ]),
    1,
    0.007
  ),
  ZSALT = 0.268;
const convientAuxSuricates = q =>
  Planete.estDesert(q) &&
  Planete.altitude(q) > NIVEAU_DES_TERRES + 0.003 &&
  !CACTI.some(c => c.p.dot(q) > Math.cos((c.r || 0.01) + 0.008)) &&
  !rochers.some(r => !r.dead && r.p.dot(q) > Math.cos(0.022));
function departDesSuricates() {
  vieDesSuricates.C = null;
  vieDesSuricates.taps = [];
  Object.assign(vieDesSuricates.st, { relief: 0, alarm: 0, guarded: 0, day: 0, up0: 0, up1: 0, dig0: 0, dig1: 0, turns: [] });
  if (!biomes.des) return;
  let best = null,
    bs = -1;
  for (let i = 0; i < 60; i++) {
    const q = Sphere.chercherLieu(convientAuxSuricates, 40, biomes.des.p, biomes.des.r * 0.8);
    if (!q) continue;
    let n = 0;
    for (let k = 0; k < 14; k++) if (convientAuxSuricates(Sphere.decaler(q, k < 7 ? 0.05 : 0.1, (k * TAU) / 7, _v5))) n++;
    if (n > bs) {
      bs = n;
      best = q;
    }
    if (n === 14) break;
  }
  if (!best || bs < 8) return;
  const C = (vieDesSuricates.C = {
    p: best,
    f: best.clone(),
    fT: 20,
    holes: [],
    S: [],
    al: 0,
    calm: 0,
    guard: null,
    sun: 0,
    wt: 3,
    night: 1,
    perch: best.clone(),
    ph: Sphere.capAuHasard(best)
  });
  for (let i = 0; i < 60 && C.holes.length < 5; i++) {
    const q = Sphere.autourDe(best, 0.085, convientAuxSuricates, 6);
    if (q && q.dot(best) < Math.cos(0.034) && !C.holes.some(h => h.p.dot(q) > Math.cos(0.042)))
      C.holes.push({ p: q, h: Sphere.capAuHasard(q) });
  }
  if (C.holes.length < 2) {
    vieDesSuricates.C = null;
    return;
  }
  for (let i = 0; i < sentinelles.n + sentinelles.petits; i++) {
    const h = C.holes[i % C.holes.length],
      pup = i >= sentinelles.n;
    C.S.push(
      new Suricate({
        i,
        pup,
        p: h.p.clone(),
        head: h.h.clone(),
        hole: h,
        st: 'in',
        t: rnd(0, 6),
        e: rnd(0.3, 0.8),
        al: 0,
        sc: pup ? 0.62 : rnd(0.94, 1.08),
        ph: rnd(0, 9),
        suri: 1,
        z: 0
      })
    );
    vieDesSuricates.st.turns.push(0);
  }
}
const zsOut = s => s.st !== 'in' && s.st !== 'run';

function journeeDesSuricates(dt) {
  for (const t of vieDesSuricates.taps) t.t -= dt;
  vieDesSuricates.taps = vieDesSuricates.taps.filter(t => t.t > 0);
  const C = vieDesSuricates.C;
  if (!C) return;
  if (C.p.dot(contemplation.vc) < Math.cos(1.25)) return;
  const el = C.p.dot(directionDuSoleil),
    rest = el < 0.06 || orages.entrer(C.p, 'sable') || Planete.pleut(C.p),
    S = C.S,
    st = vieDesSuricates.st;
  if (rest) {
    C.night = 1;
    C.guard = null;
    for (const s of S)
      if (s.st !== 'in' && s.st !== 'run') {
        s.st = 'run';
        s.wait = rnd(0, 3);
        s.slow = 1;
      }
  } else if (C.night) {
    C.night = 0;
    C.sun = 26;
    for (const s of S) if (s.st === 'in') s.t = rnd(0.5, 7);
  }
  if (C.sun > 0) C.sun -= dt;
  if (C.al > 0) C.al -= dt;
  if (C.calm > 0) C.calm -= dt;
  const out = S.filter(zsOut);
  const E = betes.eagle;
  if (E && E.prey && E.prey.suri && E.st === 'dive' && (E.prey.st === 'in' || E.p.dot(E.prey.p) > Math.cos(0.013))) {
    E.st = 'climb';
    E.prey = null;
    contemplation.evenement('surisafe', C.p);
  }
  if (
    E &&
    E.st === 'soar' &&
    out.length > 3 &&
    !(C.al > 0) &&
    E.p.dot(C.p) < Math.cos(0.16) &&
    E.p.dot(C.p) > Math.cos(0.32) &&
    Math.random() < dt * 0.03
  ) {
    E.st = 'dive';
    E.prey = pick(out);
  }
  if (!rest && out.length && C.calm <= 0) {
    const th = sentinelles.menace(C);
    if (th) {
      vieDesSuricates.alarme(C, th);
      C.calm = 24;
    }
  }
  if (!rest && (C.fT -= dt) <= 0) {
    C.fT = rnd(35, 60);
    C.f = Sphere.autourDe(C.p, 0.1, convientAuxSuricates, 12) || C.p.clone();
  }
  const g = C.guard && ['guard', 'toguard'].includes(C.guard.st) ? C.guard : (C.guard = null),
    on = g && g.st === 'guard';
  if (!rest && !(C.al > 0) && C.sun <= 0) {
    st.day += dt;
    if (on) st.guarded += dt;
  }
  if (on && (C.wt -= dt) <= 0) {
    C.wt = rnd(5, 9);
    Sons.bruit('suriwatch', C.p);
  }
  const okq = q => Planete.altitude(q) > NIVEAU_DES_TERRES;
  for (const s of S) {
    s.moving = 0;
    s.e = clamp(s.e - (dt / sentinelles.faim) * (s.st === 'guard' ? 1.15 : s.st === 'in' ? 0.1 : 1), 0, 1);
    s.t -= dt;
    switch (s.st) {
      case 'run':
        if ((s.wait -= dt) > 0) {
          s.moving = 0;
          break;
        }
        if (Animal.marcherVers(s, s.hole.p, s.slow ? 0.018 : 0.05, dt, okq) || s.done || s.p.dot(s.hole.p) > Math.cos(0.013)) {
          s.done = false;
          s.slow = 0;
          s.st = 'in';
          s.t = rnd(1, 7) + (s.pup ? 5 : 0);
          s.p.copy(s.hole.p);
        }
        break;
      case 'in':
        s.p.copy(s.hole.p);
        if (rest || C.al > 0 || s.t > 0) break;
        /* le premier passe la tête ; les autres attendent qu'il soit sorti */ if (!out.length && S.some(o => o !== s && o.st === 'peek')) {
          s.t = rnd(1, 3);
          break;
        }
        s.st = 'peek';
        s.t = rnd(1.5, 3);
        s.p.copy(s.hole.p).addScaledVector(s.hole.h, 0.0072).normalize();
        s.head.copy(s.hole.h);
        break;
      case 'peek':
        if (s.t <= 0) {
          s.p.copy(s.hole.p).addScaledVector(s.hole.h, 0.014).normalize();
          if (C.sun > 3) {
            s.st = 'bask';
            const q = Sphere.autourDe(s.hole.p, 0.03, convientAuxSuricates, 8);
            s.tg = q && q.dot(s.hole.p) < Math.cos(0.012) ? q : null;
          } else {
            s.st = 'walk';
            s.tg = null;
          }
        }
        break;
      case 'bask':
        if (s.tg) {
          if (Animal.marcherVers(s, s.tg, 0.012, dt, okq) || s.done) {
            s.done = false;
            s.tg = null;
          }
          break;
        }
        betes.tournerVers(s, directionDuSoleil, dt * 2);
        if (C.sun > 5 && C.sun < 18 && S.filter(o => o.st === 'bask' && !o.tg).length >= S.length * 0.5) {
          if (!C.bk) {
            C.bk = 1;
            contemplation.evenement('suribask', C.p);
          }
          Carnet.remarquer('suribask', C.p);
        }
        if (C.sun <= 0) {
          C.bk = 0;
          s.st = 'walk';
          s.tg = null;
          s.t = rnd(0, 3);
        }
        break;
      case 'walk':
        if (!s.tg) s.tg = s.pup ? zsMentor(s, C) : zsSpot(s, C);
        if (Animal.marcherVers(s, s.tg, s.pup ? 0.017 : 0.013, dt, okq) || s.done) {
          s.done = false;
          s.tg = null;
          s.st = s.pup ? 'beg' : 'dig';
          s.t = s.pup ? rnd(2, 5) : rnd(5, 12);
        }
        break;
      case 'mob':
        savaneEtLagune.mobile(s, dt);
        break;
      case 'beg':
        if (s.m) betes.tournerVers(s, s.m.p, dt * 4);
        if (s.t <= 0 || !s.m || !zsOut(s.m)) {
          s.st = 'walk';
          s.tg = null;
        }
        break;
      case 'dig':
        if (on) st.dig1 += dt;
        else st.dig0 += dt;
        if (Math.random() < dt * 3 && s.p.dot(contemplation.vc) > Math.cos(0.5))
          lancerGerbe(0, s.p, ['#e8c98a', '#d9b06a'], 1, 0.3, 0.5, 0.5, 0.035, 2.4);
        if (Math.random() < dt * sentinelles.trouve) {
          const b = S.find(o => o.pup && o.st === 'beg' && o.m === s);
          if (b) {
            b.e = 1;
            s.e = Math.min(1, s.e + 0.1);
            contemplation.evenement('suripup', s.p);
            Carnet.remarquer('suripup', s.p);
          } else if (savaneEtLagune.butin(s)) break;
          else s.e = Math.min(1, s.e + 0.34);
          s.t = Math.min(s.t, 1.5);
        }
        if (s.t <= 0) {
          s.st = 'walk';
          s.tg = null;
        }
        break;
      case 'up':
        if (on) st.up1 += dt;
        else st.up0 += dt;
        if (Math.random() < dt * 0.8) s.lk = Sphere.capAuHasard(s.p);
        if (s.lk) betes.tournerVers(s, _v5b.copy(s.p).addScaledVector(s.lk, 0.1), dt * 5);
        if (s.t <= 0) {
          s.st = 'walk';
          s.tg = null;
        }
        break;
      case 'toguard':
        if (g !== s) {
          s.st = 'walk';
          s.tg = null;
          break;
        }
        if (Animal.marcherVers(s, C.perch, 0.02, dt, okq) || s.done || s.p.dot(C.perch) > Math.cos(0.0125)) {
          s.done = false;
          s.st = 'guard';
          s.p.copy(C.perch);
          s.t = sentinelles.tour * rnd(0.8, 1.3);
          s.g0 = 0;
          st.turns[s.i]++;
          if (C.lastG && C.lastG !== s) {
            st.relief++;
            if (st.relief % 3 === 0) contemplation.evenement('guard', C.p);
            Carnet.remarquer('guard', C.p);
          }
          C.lastG = s;
        }
        break;
      case 'guard':
        s.g0 += dt;
        if (Math.random() < dt * 0.5) s.lk = Sphere.capAuHasard(s.p);
        if (s.lk) betes.tournerVers(s, _v5b.copy(s.p).addScaledVector(s.lk, 0.1), dt * 2.5);
        if (s.e < 0.2 || (s.t <= 0 && s.e < 0.45)) {
          C.guard = null;
          s.st = 'walk';
          s.tg = null;
          s.p.copy(C.perch).addScaledVector(s.head, 0.012).normalize();
        }
        break;
    }
    /* les deux règles : le ventre plein, je veille ; et sans veilleur, je lève la tête bien plus souvent */
    if (!s.pup && (s.st === 'dig' || s.st === 'walk') && C.sun <= 0 && !(C.al > 0)) {
      if (on && s.e > 0.68 && g === C.guard && g.g0 > sentinelles.tour * 0.5 && Math.random() < dt * 0.05) {
        /* « à moi » */ g.st = 'walk';
        g.tg = null;
        g.p.copy(C.perch).addScaledVector(g.head, 0.0126).normalize();
        C.guard = s;
        s.st = 'toguard';
      } else if (
        !C.guard &&
        s.e > sentinelles.assez &&
        (s !== C.lastG || s.e > 0.75) &&
        Math.random() < dt * sentinelles.garde * (s.e - sentinelles.assez + 0.05)
      ) {
        C.guard = s;
        s.st = 'toguard';
      } else if (Math.random() < dt * (on ? 0.02 : 0.13)) {
        s.st = 'up';
        s.t = rnd(2, 4.5);
        s.lk = null;
      }
    }
  }
  /* chacun sa place */
  for (let i = 0; i < S.length; i++)
    for (let j = i + 1; j < S.length; j++) {
      const a = S[i],
        b = S[j];
      if (!zsOut(a) || !zsOut(b) || a.st === 'guard' || b.st === 'guard' || a.st === 'peek' || b.st === 'peek') continue;
      const d = Sphere.distance(a.p, b.p),
        m = 0.0095;
      if (d > m) continue;
      _zt.copy(a.p).sub(b.p);
      if (_zt.lengthSq() < 1e-12) _zt.copy(Sphere.capAuHasard(a.p));
      _zt.normalize().multiplyScalar((m - d) * Math.min(1, dt * 4) * 0.5);
      a.p.add(_zt).normalize();
      b.p.sub(_zt).normalize();
    }
  for (const s of S)
    if (zsOut(s) && s.st !== 'guard' && s.st !== 'peek')
      for (const [q, r] of [[C.perch, 0.0125], ...C.holes.map(h => [h.p, 0.0105])]) {
        if (s.st === 'toguard' && q === C.perch) continue;
        const d = Sphere.distance(s.p, q);
        if (d < r) {
          _zt.copy(s.p).sub(q);
          if (_zt.lengthSq() < 1e-12) _zt.copy(Sphere.capAuHasard(q));
          s.p.copy(q).addScaledVector(_zt.normalize(), r).normalize();
        }
      }
}

function zsSpot(s, C) {
  for (let i = 0; i < 8; i++) {
    const q = Sphere.autourDe(C.f, 0.06, convientAuxSuricates, 4);
    if (q && !C.S.some(o => o !== s && (o.tg || o.p).dot(q) > Math.cos(0.014)) && q.dot(C.perch) < Math.cos(0.016)) return q;
  }
  return Sphere.autourDe(C.p, 0.07, convientAuxSuricates, 10) || C.p.clone();
}
function zsMentor(s, C) {
  const L = C.S.filter(o => !o.pup && ['dig', 'walk'].includes(o.st));
  s.m = L.length ? pick(L) : null;
  return s.m ? Sphere.decaler(s.m.p, 0.011, rnd(0, TAU), new V3()) : zsSpot(s, C);
}
function dessinDesSuricates(rdt, now) {
  let u = 0,
    f = 0,
    h = 0,
    p = 0;
  const C = vieDesSuricates.C;
  if (C && C.p.dot(contemplation.vc) > Math.cos(0.75)) {
    for (const o of C.holes) {
      Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), Planete.rayonDuSol(o.p) - 0.004, 1.35);
      zsHole.setMatrixAt(h++, _zM);
    }
    Dessin.repereEn(C.perch, C.ph, Planete.rayonDuSol(C.perch) - 0.006, 1.35);
    zsPerch.setMatrixAt(p++, _zM);
    for (const s of C.S) {
      if (s.st === 'in') {
        s.vp = null;
        continue;
      }
      if (!s.vp) {
        s.vp = s.p.clone();
        s.z = s.st === 'peek' ? -0.16 : 0;
      } else Dessin.suivreLeSol(s.vp, s.p, Math.min(1, rdt * 9));
      const up = ['peek', 'up', 'guard', 'beg'].includes(s.st) || (s.st === 'mob' && !s.moving) || (s.st === 'bask' && !s.tg),
        tz = s.st === 'guard' ? ZSALT * 1.35 - 0.006 : s.st === 'peek' ? -0.085 : 0;
      s.z += (tz - s.z) * Math.min(1, rdt * (s.st === 'guard' ? 5 : 4));
      const near = s.st === 'toguard' ? clamp(1 - (Sphere.distance(s.p, C.perch) - 0.0125) / 0.008, 0, 1) * ZSALT * 0.7 : 0;
      s.k = (s.k ?? 0) + ((up ? 1 : 0) - (s.k ?? 0)) * Math.min(1, rdt * 7);
      const ph = now * 3.4 + s.ph,
        run = s.moving ? Math.abs(Math.sin(ph * 4)) * (s.st === 'run' ? 0.03 : 0.012) : 0;
      if (s.k > 0.5) {
        const br = 1 + 0.02 * Math.sin(now * 2.2 + s.ph),
          yaw =
            s.st === 'bask'
              ? 0.12 * Math.sin(now * 0.5 + s.ph)
              : 0.55 * Math.sin(now * 0.8 + s.ph) * (Math.sin(now * 0.33 + s.ph) > 0 ? 1 : 0.2);
        Dessin.repereEn(
          s.vp,
          Dessin.tourDeFace(s.vp, s.head),
          Planete.rayonDuSol(s.vp) + s.z + near,
          1.75 * s.sc,
          s.st === 'bask' ? -0.13 : s.st === 'beg' ? 0.08 * Math.sin(now * 9 + s.ph) : 0,
          0,
          yaw,
          (0.62 + 0.38 * (s.k - 0.5) * 2) * br
        );
        zsUpM.setMatrixAt(u++, _zM);
      } else {
        Dessin.repereEn(
          s.vp,
          Dessin.tourDeFace(s.vp, s.head),
          Planete.rayonDuSol(s.vp) + s.z + near + run,
          1.75 * s.sc,
          s.st === 'dig' ? 0.42 + 0.14 * Math.sin(now * 17 + s.ph) : -0.8 * s.k + (s.moving ? 0.07 * Math.sin(ph * 4) : 0),
          s.st === 'dig' ? 0.07 * Math.sin(now * 8.5 + s.ph) : 0,
          0
        );
        {
          const r = gestes.etape(s, rdt, 0.07 * s.sc, {
            g: s.st === 'run' ? 1 : 0,
            h: s.st === 'dig' ? 0.35 : 0,
            tp: s.st === 'run' ? 1.1 : 0
          });
          if (s.st === 'dig') {
            r.ph += rdt * 26;
            r.a = 0.7;
          }
          gestesJustes.poserEn(zsFourM, f, r, 0.2 * Math.sin(now * 3 + s.ph));
        }
        zsFourM.setMatrixAt(f++, _zM);
      }
    }
  }
  zsUpM.count = u;
  zsFourM.count = f;
  zsHole.count = h;
  zsPerch.count = p;
  for (const x of [zsUpM, zsFourM, zsHole, zsPerch]) x.instanceMatrix.needsUpdate = true;
}

monterLeSquelette(z2Sheep, 'BBBBBBHPPHHHHHLLLL', {
  lv: 1,
  cou: [0.075, 0.055],
  n: [0.3, 0.15],
  h: [0.31, 0.2],
  hip: 0.17,
  k: 0.25,
  l: 0.13
});
monterLeSquelette(z2Wolf, 'BBHHHOOHHHHHTLLLL', {
  lv: -1,
  cou: [0.082, 0.06],
  n: [0.36, 0.15],
  h: [0.43, 0.25],
  hip: 0.2,
  t: [0.36, -0.22],
  tl: 0.2,
  k: 0.4,
  l: 0.1
});
monterLeSquelette(czDeerM, 'BBNHHOOHHTLLLL', {
  lv: 1,
  n: [0.41, 0.13],
  h: [0.58, 0.21],
  hip: 0.3,
  t: [0.42, -0.2],
  tl: 0.04,
  k: 0.42,
  l: 0.115
});
monterLeSquelette(czAntM, 'H', { n: [0.41, 0.13], h: [0.58, 0.21], hip: 0.3, k: 0.42, l: 0.115 });
monterLeSquelette(z2Fox, 'BBHHHOOHHLLLLTT', {
  lv: -1,
  cou: [0.054, 0.042],
  n: [0.22, 0.11],
  h: [0.27, 0.16],
  hip: 0.16,
  t: [0.22, -0.11],
  tl: 0.16,
  k: 0.4,
  l: 0.07
});
monterLeSquelette(z2Bear, 'BHHHOOHHLLLL', { lv: -1, cou: [0.11, 0.085], n: [0.33, 0.12], h: [0.37, 0.18], hip: 0.21, k: 0.4, l: 0.1 });
monterLeSquelette(z3Sow, 'BBBHHHHOOHHLLLLT', {
  cou: [0.085, 0.075, 0.02],
  n: [0.22, 0.12],
  h: [0.2, 0.19],
  hip: 0.12,
  t: [0.27, -0.17],
  tl: 0.08,
  k: 0.3,
  l: 0.05
});
monterLeSquelette(z3Piglet, 'BBBHHHHOOBBBBLLLLT', {
  cou: [0.085, 0.075, 0.02],
  n: [0.22, 0.12],
  h: [0.2, 0.19],
  hip: 0.12,
  t: [0.27, -0.17],
  tl: 0.08,
  k: 0.3,
  l: 0.05
});
monterLeSquelette(czCamelM, 'BBBBBNHNHHHHHHHHHHHOOHTT', {
  lv: 1,
  n: [0.5, 0.2],
  h: [0.55, 0.405],
  hip: 0.42,
  t: [0.53, -0.23],
  tl: 0.12,
  k: -0.72,
  l: 0
});
monterLeSquelette(z2Heron, 'BBT' + 'BBB'.repeat(2) + 'BBB' + 'NNNNN' + 'HHHHHH' + 'HHHHHH' + 'LLLLLL'.repeat(2), {
  n: [0.35, 0.07],
  h: [0.512, 0.108],
  hip: 0.28,
  t: [0.32, -0.08],
  tl: 0.1,
  k: 0.55,
  l: 0.06
});
monterLeSquelette(z2Hog, 'B'.repeat(z2Hog.geometry.userData.n.length - 15) + 'HHHOO' + 'HHHHHH' + 'LLLL', {
  n: [0.03, 0.045],
  h: [0.03, 0.06],
  hip: 0.027,
  k: 0.3
});
monterLeSquelette(z2Frog, 'BBBBB' + 'BBB' + 'BBBBBB' + 'LLLLLLLLLL', { n: [0.03, 0.01], h: [0.04, 0.02], hip: 0.034, k: 0.2 });
monterLeSquelette(z2Swan, 'BBT' + 'BBB'.repeat(2) + 'NNNNN' + 'HHHH' + 'HHHHHH', {
  n: [0.07, 0.085],
  h: [0.236, 0.09],
  hip: 0.05,
  t: [0.07, -0.08],
  tl: 0.04,
  k: 0.55,
  l: 0.02
});
monterLeSquelette(z2Duck, 'BBTT' + 'BBB'.repeat(2) + 'T' + 'NN' + 'HHH' + 'HHHHHH', {
  n: [0.05, 0.048],
  h: [0.08, 0.055],
  hip: 0.05,
  t: [0.05, -0.06],
  tl: 0.03,
  k: 0.3,
  l: 0.02
});
monterLeSquelette(z2Squir, 'BBHOOHHTLLLL', {
  cou: [0.027, 0.023, 0.008],
  n: [0.07, 0.02],
  h: [0.09, 0.03],
  hip: 0.04,
  t: [0.05, -0.04],
  tl: 0.06,
  k: 0.5
});
monterLeSquelette(z3Otter, 'Q', { hip: 0.2 });
monterLeSquelette(z3Liz, 'Q', { hip: 0.1 });
monterLeSquelette(z2Dolph, 'S', { hip: 0.3 });
monterLeSquelette(czWhaleM, 'S', { hip: 1 });
monterLeSquelette(zsFourM, 'BBBBLLLLTTHHHHHHHHH', { n: [0.055, 0.02], h: [0.066, 0.036], hip: 0.04, t: [0.055, -0.055], tl: 0.06, k: 0.3 });
