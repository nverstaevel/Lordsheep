/* ================= v69 : alliances et ruses =================
   Des liens qui ne sont ni la chasse ni la fuite : prévenir, garder, partager, tromper.
   - Le geai crie, tous comprennent : les bêtes écoutent l'alarme des autres espèces (Magrath, 2015) ; la marmotte siffle, le bouquetin lève la tête ;
   - les crabes violonistes saluent en cadence : oscillateurs couplés, comme les lucioles (Backwell, 1998) ;
   - la fourmi garde le puceron contre la coccinelle, en échange du miellat ;
   - le coucou confie son œuf au merle ; le blaireau creuse, le renard s'installe ;
   - les petites tortues courent vers l'horizon le plus clair. */
class Marmotte extends Animal {}
class BebeTortue extends Animal {}
class Geai extends Animal {
  donnerLAlerte(th) {
    this.cd = rnd(16, 26);
    this.cr = 1.6;
    alliances.st.cri++;
    Sons.bruit('geai', this.p);
    Animal.orienter(this, th.p, 1);
    contemplation.evenement('geaicri', this.p);
    Carnet.remarquer('geaicri', this.p);
    alliances.on2 = 1;
    alliances.onde = { p: this.p.clone(), y: this.y, t: 0 };
    let n = 0;
    for (const r of lapins)
      if (r.alive && r.p.dot(this.p) > Math.cos(0.17)) {
        r.jay = rnd(1.6, 2.6);
        r.jth = th;
        n++;
      }
    for (const e of contemplation.walkers)
      if (e.kind === 'deer' && !e.adieu && !e.duel && !(e.run > 0) && e.p.dot(this.p) > Math.cos(0.2)) {
        e.run = rnd(2, 3.2);
        e.z3 = null;
        e.st = 'walk';
        e.tg = z2Away(e, th, 0.13);
        n++;
      }
    for (const v of betesDesPays.voles) if (v.st === 'out' && v.p.dot(this.p) > Math.cos(0.15)) v.st = 'flee';
    const L = alliances.L;
    if (th === L && ['rampe', 'affut'].includes(L.st)) {
      L.st = 'rode';
      L.tg = null;
      L.prey = null;
      L.cd = rnd(25, 45);
      L.vexe = 4;
    }
    return n;
  }
}
class Lynx extends Animal {}
class Blaireau extends Animal {}
class Coucou extends Animal {}
class Tortue extends Animal {
  /* la tortue de mer aussi connaît l'adresse */
  visiterLeRecif(dt) {
    this.sale = (this.sale ?? rnd(0.2, 0.8)) + dt / 75;
    if (this.rs) {
      const S = this.rs;
      this.rt += dt;
      if (this.rt > 75 || this.sale <= 0 || S.nd < -0.05) {
        this.rs = null;
        this.sale = Math.min(this.sale, 0);
        if (S.to && S.to.t === this) S.to = null;
        return false;
      }
      const d = Sphere.distance(this.p, S.p),
        o = _xc.copy(S.p);
      this.br += (0.15 - this.br) * Math.min(1, dt);
      if (d > 0.02) {
        Animal.orienter(this, o, Math.min(1, dt * 1.6));
        Animal.faireAvancer(this, Math.min(0.014, d * 0.4), dt);
        if (Planete.altitude(_xa.copy(this.p).addScaledVector(this.h, 0.03).normalize()) > -0.012) this.rt += dt * 6;
      } else {
        if (!S.to) {
          S.to = { t: this, to: 1, S, sv: 1, k: 'tor' };
          recif.st.tortue++;
          contemplation.evenement('tortuesoin', S.p);
          Carnet.remarquer('tortuesoin', S.p);
        }
        this.sale -= dt * 0.055;
        Animal.faireTourner(this, dt * 0.12);
      }
      if (S.to && S.to.t === this) {
        _xa.copy(this.p).sub(S.p);
        S.to.x = _xa.dot(S.u) * R;
        S.to.y = _xa.dot(S.v) * R;
        S.to.r = R - 0.1;
        S.to.a = Math.atan2(this.h.dot(S.v), this.h.dot(S.u));
      }
      return true;
    }
    if (this.sale > 1) {
      const S = recif.S.find(s => s.nd > 0.1 && !s.to && Sphere.distance(s.p, this.p) < 0.75 && !alliances.T.some(o => o.rs === s));
      if (S) {
        this.rs = S;
        this.rt = 0;
        return true;
      }
      this.sale = 0.8;
    }
    return false;
  }
}
class AlliancesEtRuses {
  geai = SUR_TELEPHONE ? 3 : 4;
  marm = SUR_TELEPHONE ? 5 : 7;
  crabe = SUR_TELEPHONE ? 8 : 14;
  cocc = SUR_TELEPHONE ? 4 : 6;
  petits = SUR_TELEPHONE ? 10 : 16;
  glands = 8;

  vivreGeai(dt) {
    const L = alliances.L,
      D = alliances.D,
      th0 = 0.24;
    for (const j of alliances.J) {
      j.cd = Math.max(0, (j.cd || 0) - dt);
      j.cr = Math.max(0, (j.cr || 0) - dt);
      if (j.battreEnVol(dt)) continue;
      j.t -= dt;
      const nt = Horloge.faitNuit(j.p);
      if (!nt && !(j.cd > 0)) {
        const th = D.find(e => e.p.dot(j.p) > Math.cos(th0));
        if (th && Math.random() < dt * (th === L ? 0.16 : 0.3)) {
          j.donnerLAlerte(th);
          if (j.st === 'sol') j.t = 0;
        }
      }
      if (j.st === 'arbre') {
        const t = j.tr;
        if (!t || t.dead || t.amt < 1) {
          j.tr = alArbre(j, j.p, 0.4);
          if (j.tr) alVole(j, j.tr.p, alCime(j.tr), 'arbre');
          continue;
        }
        j.y = alCime(t);
        if (nt || j.t > 0) continue;
        const au = ecosysteme.si === 2,
          hi = ecosysteme.si === 3;
        if (((au && alliances.G.length < this.glands) || (hi && alliances.G.length && Math.random() < 0.5)) && Math.random() < 0.75) {
          const g = !au && Sphere.plusProche(alliances.G, j.p, 0.6, () => true),
            q = g
              ? g.p
              : Sphere.autourDe(
                  j.p,
                  0.22,
                  q => Planete.estLibrePourPousser(q) && !vgBusy(q) && !z2Beasts().some(e => e.p.dot(q) > Math.cos(0.04)),
                  20
                );
          if (q) {
            j.gl = g || null;
            j.port = au ? 1 : 0;
            alVole(j, q, Planete.rayonDuSol(q), 'sol');
            j.pose = 1;
            continue;
          }
        }
        const suit = L && L.st !== 'dort' && Sphere.distance(L.p, j.p) < 0.8 && Math.random() < 0.4,
          n = alArbre(j, suit ? L.p : j.p.dot(contemplation.vc) > 0.8 ? j.p : contemplation.vc, suit ? 0.2 : 0.4);
        if (n) {
          j.tr = n;
          alVole(j, n.p, alCime(n), 'arbre');
        } else j.t = 8;
      } else {
        if (j.pose) {
          j.pose = 0;
          j.t = 5;
        }
        j.y = Planete.rayonDuSol(j.p);
        const th = Sphere.plusProcheParmi([...betes.foxes, ...betes.wolves, ...(L ? [L] : [])], j.p, 0.06);
        if (j.t <= 0 || th) {
          if (!th) {
            if (j.port) {
              alliances.G.push({ p: j.p.clone(), t: 0, an: ecosysteme.year });
              contemplation.evenement('gland', j.p);
              Carnet.remarquer('gland', j.p);
            } else if (j.gl) alliances.G = alliances.G.filter(g => g !== j.gl);
          }
          j.port = 0;
          j.gl = null;
          const n = alArbre(j, j.p, 0.3);
          if (n) {
            j.tr = n;
            alVole(j, n.p, alCime(n), 'arbre');
          }
        }
      }
    }
    if (ecosysteme.si === 0 && ecosysteme.f > 0.2)
      for (const g of alliances.G)
        if (Math.random() < dt * 0.03) {
          g.x = 1;
          if (
            Math.random() < 0.45 &&
            arbres.length < Math.min(MAXT, vegetationVivante.foret + 24) &&
            Planete.estLibrePourPousser(g.p) &&
            !vgBusy(g.p)
          ) {
            addRes(arbres, MAXT, g.p, 0.1);
            const t = arbres[arbres.length - 1];
            t.sap = true;
            t.age = 0;
            t.geai = 1;
            alliances.st.chene++;
            contemplation.evenement('chene', g.p);
            Carnet.remarquer('chene', g.p);
          }
        }
    if (alliances.G.some(g => g.x)) alliances.G = alliances.G.filter(g => !g.x);
  }

  /* --- les marmottes --- */
  commencerMarmottes() {
    let c = null;
    for (const m of relief.L.filter(m => m.top).sort((a, b) => b.h - a.h)) {
      let bs = 9;
      for (let i = 0; i < 500; i++) {
        const q = Sphere.decaler(m.top, rnd(0.07, 0.3), rnd(0, TAU), new V3()),
          h = Planete.altitude(q);
        if (
          h < 0.075 ||
          h > 0.27 ||
          Planete.pente(q) > 0.95 ||
          Planete.estMouille(q, 0.02) ||
          relief.S.some(t => t.p.dot(q) > Math.cos(0.014))
        )
          continue;
        let k = 0;
        for (let j = 0; j < 8; j++) if (!alAlp(Sphere.decaler(q, 0.035, (j * TAU) / 8, _ia))) k++;
        for (const L of [relief.S, arbres])
          for (const t of L) if (!t.dead && t.p.dot(q) > Math.cos(0.06)) k += t.p.dot(q) > Math.cos(0.035) ? 2 : 0.7;
        const s = Planete.pente(q) + k * 0.4 + Math.random() * 0.2;
        if (s < bs) {
          bs = s;
          c = q;
        }
      }
      if (c) break;
    }
    if (!c) return;
    const M = (alliances.M = { c, T: [], S: [], al: 0, cd: 0, gt: 0 });
    const lib = q => alAlp(q) && !relief.S.some(t => t.p.dot(q) > Math.cos(0.013)) && !relief.B.some(t => t.p.dot(q) > Math.cos(0.018));
    for (let i = 0; i < 4; i++) {
      const q = Sphere.placeLibre(
        c,
        i ? 0.06 : 0.004,
        lib,
        M.T.map(t => t.p),
        0.035,
        60
      );
      if (q) M.T.push({ p: q, h: Sphere.capAuHasard(q) });
    }
    if (!M.T.length) {
      alliances.M = null;
      return;
    }
    for (let i = 0; i < this.marm; i++) {
      const t = M.T[i % M.T.length];
      M.S.push(
        new Marmotte({
          p: t.p.clone(),
          head: Sphere.capAuHasard(t.p),
          st: 'in',
          t: rnd(1, 12),
          tr: t,
          sc: i > this.marm - 3 ? 0.62 : rnd(0.92, 1.08),
          id: i,
          ph: rnd(0, 9),
          up: 0
        })
      );
    }
    M.ok = lib;
  }

  vivreTortues(dt) {
    const fen = (ecosysteme.si === 0 && ecosysteme.f > 0.5) || ecosysteme.si === 1 || (ecosysteme.si === 2 && ecosysteme.f < 0.25);
    for (const t of alliances.T) {
      const b = t.b;
      t.t -= dt;
      const go = (p, sp) => {
          Animal.orienter(t, p, Math.min(1, dt * 1.6));
          Animal.faireAvancer(t, sp, dt);
          return Sphere.distance(t.p, p) < 0.006;
        },
        nage = Planete.altitude(t.p) < -0.004;
      if (t.st === 'mer' && recif.on && t.visiterLeRecif(dt)) continue;
      if (t.st === 'mer') {
        if (!t.tg || t.t <= 0) {
          t.t = rnd(8, 18);
          t.tg = Sphere.autourDe(b.mer, 0.16, q => Planete.altitude(q) < -0.022, 14) || b.mer.clone();
        }
        if (go(t.tg, 0.011) || Planete.altitude(_ia.copy(t.p).addScaledVector(t.h, 0.03).normalize()) > -0.012) {
          t.tg = null;
          if (Planete.altitude(t.p) > -0.012) Animal.orienter(t, b.mer, 1);
        }
        t.br = 0.5 + 0.5 * Math.sin(T * 0.35 + t.ph);
        if (fen && Horloge.faitNuit(b.p) && b.an !== ecosysteme.year && !(b.t2 && b.t2 !== t) && !Planete.estGelee(b.mer)) {
          b.t2 = t;
          t.st = 'monte';
          t.t = 90;
          t.but = Sphere.autourDe(b.p, 0.018, q => Planete.altitude(q) > 0.005 && okSable(q), 20) || b.p.clone();
        }
      } else if (t.st === 'monte') {
        if (go(t.but, nage ? 0.014 : 0.0048) || t.t <= 0) {
          t.st = 'pond';
          t.t = 13;
          t.h.negate();
        }
      } else if (t.st === 'pond') {
        if (Math.random() < dt * 3)
          lancerGerbe(0, _ia.copy(t.p).addScaledVector(t.h, -0.012).normalize(), ['#e8d29a', '#d8bd80'], 2, 0.4, 1, 0.7, 0.035, 3);
        if (t.t <= 0) {
          b.an = ecosysteme.year;
          b.t2 = null;
          alliances.O.push({ p: t.p.clone(), h: t.h.clone(), b, t: 0, n: this.petits, l: rnd(55, 80) });
          alliances.st.ponte++;
          contemplation.evenement('ponte', t.p);
          Carnet.remarquer('ponte', t.p);
          t.st = 'retour';
          t.t = 90;
        }
      } else {
        if (go(b.mer, nage ? 0.014 : 0.0055) || t.t <= 0 || Planete.altitude(t.p) < -0.022) {
          t.st = 'mer';
          t.tg = null;
        }
      }
    }
    for (const o of alliances.O) {
      o.t += dt;
      if (o.t > o.l && (o.p.dot(directionDuSoleil) < 0.35 || o.t > o.l + 60)) {
        if ((o.k = (o.k || 0) - dt) <= 0 && o.n > 0) {
          o.k = rnd(0.25, 0.9);
          o.n--;
          const p = Sphere.decaler(o.p, rnd(0, 0.004), rnd(0, TAU), new V3());
          alliances.H.push(
            new BebeTortue({ p, h: Sphere.capAuHasard(p), t: 0, ph: rnd(0, 9), v: rnd(0.0042, 0.0062), b: o.b, st: 'court' })
          );
          if (o.n === this.petits - 4) {
            contemplation.evenement('course', o.p);
            Carnet.remarquer('course', o.p);
          }
        }
        if (o.n <= 0) o.x = 1;
      }
    }
    if (alliances.O.some(o => o.x)) alliances.O = alliances.O.filter(o => !o.x);
    for (const x of alliances.H) {
      x.t += dt;
      if (x.st === 'court') {
        if (x.t > 1) Animal.orienter(x, x.b.mer, Math.min(1, dt * 1.4));
        Animal.faireTourner(x, Math.sin(x.t * 2.1 + x.ph) * dt * 0.8);
        Animal.faireAvancer(x, x.v * (Math.sin(x.t * 1.3 + x.ph) > -0.75 ? 1 : 0.1), dt);
        if (Planete.altitude(x.p) < -0.005) {
          x.st = 'nage';
          x.t = 0;
          alliances.st.mer++;
          if (Math.random() < 0.4) lancerParticule(2, x.p.clone().multiplyScalar(R + 0.01), x.p, 0, 0, 0.7, 0.06, '#fff');
        } else if (x.t > 90) x.x = 1;
      } else if (x.st === 'nage') {
        Animal.orienter(x, x.b.mer, Math.min(1, dt));
        Animal.faireAvancer(x, 0.009, dt);
        if (x.t > 12) x.x = 1;
      } else if (x.st === 'pris') {
        const c = x.by;
        if (!c || c.st !== 'butin') x.x = 1;
        else x.p.copy(c.p);
      }
    }
    if (alliances.H.some(x => x.st === 'court')) {
      const x = pick(alliances.H.filter(x => x.st === 'court'));
      if (!Horloge.faitNuit(x.p))
        for (const f of contemplation.flocks)
          if (f.k.n === 'mouettes' && f.st === 'fly' && Sphere.distance(f.p, x.p) < 1.1) {
            Animal.orienter(f, x.p, Math.min(1, dt * 2));
            f.dcd = 3;
            if (Sphere.distance(f.p, x.p) < 0.12 && Math.random() < dt * 0.16) {
              const b = f.birds.find(b => b.dk === undefined && !(b.fish > 0));
              if (b) {
                b.dk = 0;
                b.dp = x.p.clone();
                x.mo = 0.75;
              }
            }
          }
    }
    for (const x of alliances.H)
      if (x.mo > 0 && (x.mo -= dt) <= 0) {
        x.x = 1;
        alliances.st.pris++;
      }
    if (alliances.H.some(x => x.x)) alliances.H = alliances.H.filter(x => !x.x);
  }

  oiseaux(c, v, t, extra) {
    return Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.036, 9, 7), c, Forme.placeSimple(0, 0.05, 0, 0.85, 0.88, 1.35)],
        [Forme.sphere(0.028, 8, 6), v, Forme.placeSimple(0, 0.043, 0.012, 0.82, 0.8, 1.25)],
        [Forme.sphere(0.025, 8, 6), c, Forme.placeSimple(0, 0.088, 0.036)],
        [Forme.boite(0.026, 0.007, t), extra ? '#1f2128' : '#4a5260', Forme.placeSimple(0, 0.052, -0.045 - t / 2)],
        [Forme.cone(0.007, 0.03, 5), '#2b2b30', Forme.placeSimple(0, 0.085, 0.071, 1, 1, 1, Math.PI / 2)],
        [Forme.sphere(0.0058, 5, 4), '#111111', Forme.placeSimple(0.017, 0.093, 0.048)],
        [Forme.sphere(0.0058, 5, 4), '#111111', Forme.placeSimple(-0.017, 0.093, 0.048)],
        [Forme.cylindre(0.003, 0.003, 0.034, 4), '#a8763a', Forme.placeSimple(0.011, 0.014, 0.004)],
        [Forme.cylindre(0.003, 0.003, 0.034, 4), '#a8763a', Forme.placeSimple(-0.011, 0.014, 0.004)],
        ...(extra || [])
      ]),
      extra ? this.geai : 1,
      0.006
    );
  }

  ondeGravite(s) {
    return Forme.enNombre(
      Forme.assembler([
        [Forme.boite(0.045, 0.006, 0.044), '#cf9a86', Forme.placeSimple(s * 0.022, 0, 0)],
        [Forme.boite(0.02, 0.0075, 0.018), '#3f8fe0', Forme.placeSimple(s * 0.045, 0.0005, 0.016)],
        [Forme.boite(0.036, 0.006, 0.036), '#1f2128', Forme.placeSimple(s * 0.06, 0, -0.004)],
        [Forme.boite(0.014, 0.007, 0.014), '#ffffff', Forme.placeSimple(s * 0.045, 0.0005, -0.012)]
      ]),
      this.geai
    );
  }
}
const alliancesEtRuses = new AlliancesEtRuses();
const _ia = new V3(),
  _ib = new V3(),
  _ic = new V3();
function alReset() {
  Object.assign(alliances, {
    on: 0,
    J: [],
    L: null,
    M: null,
    B: null,
    K: null,
    N: [],
    T: [],
    O: [],
    H: [],
    C: [],
    X: [],
    G: [],
    P: [],
    tk: 0,
    ny: -1,
    st: { cri: 0, bond: 0, rate: 0, chene: 0, ponte: 0, mer: 0, pris: 0, coucou: 0 }
  });
}
const alAlp = q => {
  const h = Planete.altitude(q);
  return h > 0.055 && h < 0.3 && Planete.pente(q) < 1.45 && !Planete.estMouille(q, 0.006);
};
const alVole = (m, to, y, nx) => {
  m.st = 'vole';
  m.f = m.p.clone();
  m.to = to.clone();
  m.y0 = m.y;
  m.y1 = y;
  m.k = 0;
  m.nx = nx;
  m.dur = 0.7 + Sphere.distance(m.p, to) / 0.07;
};

const alCime = t => Planete.rayonDuSol(t.p) + Dessin.cime(t) - 0.03;
/* --- le geai : la sentinelle, et le planteur --- */
function alArbre(m, c, r) {
  const L = arbres.filter(
    t =>
      t.amt >= 1.2 &&
      !t.dead &&
      !t.sap &&
      Sphere.distance(t.p, c) < r &&
      !alliances.J.some(o => o !== m && o.tr === t) &&
      !cercleDeVie.M.some(o => o.tr === t) &&
      !z7Big(t)
  );
  return pick(L) || Sphere.plusProche(arbres, c, 3, t => t.amt >= 1 && !t.dead && !t.sap);
}

/* --- le lynx --- */
const okLyn = q => Planete.convientALaCourse(q) && !Planete.estDesert(q);
function alLyn(dt) {
  const L = alliances.L;
  if (!L) return;
  L.t -= dt;
  L.cd = Math.max(0, (L.cd || 0) - dt);
  L.vexe = Math.max(0, (L.vexe || 0) - dt);
  L.moving = 0;
  const nd = L.p.dot(directionDuSoleil),
    act = nd < 0.45 && nd > -0.75;
  if (L.st === 'dort') {
    if (act && L.t <= 0) {
      L.st = 'rode';
      L.tg = null;
    }
    return;
  }
  if (L.st === 'mange') {
    if (L.t <= 0) {
      cercleDeLaVie.humusCe(L.p, 0.25, 'lapin');
      L.st = 'toilette';
      L.t = 8;
    }
    return;
  }
  if (L.st === 'toilette' || L.st === 'affut0') {
    if (L.t <= 0) {
      L.st = 'rode';
      L.tg = null;
    }
    return;
  }
  if (L.st === 'fuite') {
    if (Animal.marcherVers(L, L.tg, 0.05, dt, okLyn) || L.done || L.t <= 0) {
      L.done = false;
      L.st = 'affut0';
      L.t = rnd(3, 6);
    }
    return;
  }
  if (z2Hunting() && Sphere.plusProcheParmi(betes.wolves, L.p, 0.14) && L.st !== 'bond') {
    L.tg = z2Away(L, Sphere.plusProcheParmi(betes.wolves, L.p, 0.2), 0.2);
    L.st = 'fuite';
    L.t = 7;
    return;
  }
  if (L.st === 'bond') {
    const r = L.prey;
    if (!r || !r.alive || L.t <= 0) {
      L.st = 'affut0';
      L.t = rnd(4, 7);
      L.cd = rnd(20, 40);
      L.lap = 1;
      alliances.st.rate++;
      contemplation.evenement('bondrate', L.p);
      return;
    }
    Animal.marcherVers(L, r.p, 0.081, dt, okLyn);
    L.done = false;
    if (Sphere.distance(L.p, r.p) < 0.011) {
      r.alive = false;
      L.st = 'mange';
      L.t = 14;
      L.cd = rnd(110, 190);
      L.lap = 0;
      alliances.st.bond++;
      cercleDeVie.fa.chasse = (cercleDeVie.fa.chasse || 0) + 1.6;
      contemplation.evenement('bond', L.p);
      Carnet.remarquer('bond', L.p);
    }
    return;
  }
  if (L.st === 'rampe') {
    const r = L.prey,
      a = r && Sphere.distance(L.p, r.p);
    if (!r || !r.alive || a > 0.32 || L.t <= 0) {
      L.st = 'rode';
      L.tg = null;
      L.cd = 12;
      return;
    }
    if (a < 0.052) {
      L.st = 'bond';
      L.t = 2;
      return;
    }
    if (r.job === 1 || r.job === 6 || !r.moving || a > 0.12) {
      Animal.marcherVers(L, r.p, a > 0.12 ? 0.015 : 0.0085, dt, okLyn);
      if (L.done) {
        L.done = false;
        L.t -= 3;
      }
    } else Animal.orienter(L, r.p, Math.min(1, dt * 4));
    return;
  }
  if (!act) {
    if (Animal.marcherVers(L, L.home, 0.012, dt, okLyn) || L.done || (L.rt = (L.rt || 0) + dt) > 60) {
      L.done = false;
      L.rt = 0;
      L.st = 'dort';
      L.t = 10;
    }
    return;
  }
  if (!(L.cd > 0) && Math.random() < dt * 0.7 && lapins.length > 5) {
    const r = Sphere.plusProche(lapins, L.p, 0.3, r => r.alive && okLyn(r.p));
    if (r) {
      L.st = 'rampe';
      L.prey = r;
      L.t = 38;
      return;
    }
  }
  if (!(L.mc > 0)) {
    const f = contemplation.walkers.find(e => e.fa && e.sc < 1.2 && !e.adieu && e.p.dot(L.p) > Math.cos(0.17));
    if (f) {
      const m = Sphere.plusProcheParmi(
        contemplation.walkers.filter(e => e.kind === 'deer' && !e.fa && !e.stag && !e.adieu && !e.duel && e.hc === f.hc),
        f.p,
        0.3
      );
      if (m) {
        m.def = { t: 0 };
        L.mc = 90;
        L.st = 'affut1';
        L.t = 14;
        L.fa = f;
      }
    }
  } else L.mc -= dt;
  if (L.st === 'affut1') {
    if (L.fa) Animal.orienter(L, L.fa.p, Math.min(1, dt * 3));
    if (L.t <= 0) {
      L.st = 'rode';
      L.tg = null;
    }
    return;
  }
  if (!L.tg || L.done || (L.rt = (L.rt || 0) + dt) > 30) {
    L.done = false;
    L.rt = 0;
    const f = !(L.mc > 0) && Math.random() < 0.65 && contemplation.walkers.find(e => e.fa && e.sc < 1.2 && Sphere.distance(e.p, L.p) < 1.6),
      r = !f && Math.random() < 0.6 && Sphere.plusProche(lapins, L.p, 1.2, r => r.alive && Sphere.distance(r.p, L.p) > 0.15),
      c = f ? f.p : r ? r.p : L.p.dot(contemplation.vc) > 0.3 ? L.p : contemplation.vc;
    L.tg =
      Sphere.autourDe(
        Sphere.decaler(L.p, Math.min(0.22, Sphere.distance(L.p, c)), 0, _ia)
          .copy(L.p)
          .lerp(c, Math.min(1, 0.22 / Math.max(0.01, Sphere.distance(L.p, c))))
          .normalize(),
        0.08,
        okLyn,
        20
      ) || L.home;
    if (Math.random() < 0.3) {
      L.st = 'affut0';
      L.t = rnd(3, 8);
      return;
    }
  }
  if (Animal.marcherVers(L, L.tg, 0.0135, dt, okLyn)) L.tg = null;
}

function alMarm(dt) {
  const M = alliances.M;
  if (!M) return;
  const nd = M.c.dot(directionDuSoleil),
    hiv = ecosysteme.si === 3 || ecosysteme.snow > 0.5,
    jour = nd > 0.08 && !hiv;
  M.al = Math.max(0, M.al - dt);
  M.cd = Math.max(0, M.cd - dt);
  const S = M.S,
    dh = S.filter(m => m.st !== 'in');
  if (jour && dh.length > 1 && !(M.cd > 0)) {
    const E = betes.eagle,
      air =
        E && !['roost', 'perch', 'eat', 'toRoost'].includes(E.st) && E.p.dot(M.c) > Math.cos(0.2)
          ? E
          : cercleDeVie.J && ['bas', 'vol'].includes(cercleDeVie.J.st) && cercleDeVie.J.p.dot(M.c) > Math.cos(0.1)
            ? cercleDeVie.J
            : null,
      sol = Sphere.plusProcheParmi(
        [
          ...betes.foxes.filter(f => f.moving),
          ...betes.wolves,
          ...betes.bears.filter(b => b.moving),
          ...(alliances.L && alliances.L.moving ? [alliances.L] : [])
        ],
        M.c,
        0.15
      );
    if (air || sol) {
      M.al = rnd(7, 12);
      M.cd = M.al + rnd(25, 45);
      M.air = !!air && !sol;
      const g = dh.find(m => m.st === 'garde') || dh[0];
      g.cri = 1.4;
      Sons.bruit(M.air ? 'sifflet' : 'sifflets', g.p);
      contemplation.evenement('sifflet', g.p);
      Carnet.remarquer('sifflet', g.p);
      alliances.onde = { p: g.p.clone(), y: Planete.rayonDuSol(g.p) + 0.2, t: 0 };
      for (const m of dh) {
        m.st = 'fuite';
        m.w = m === g ? 0.9 : rnd(0, 0.25);
        let b = null,
          bd = -1;
        for (const t of M.T) {
          const d = t.p.dot(m.p);
          if (d > bd) {
            bd = d;
            b = t;
          }
        }
        m.tr = b;
        m.duo = null;
      }
      for (const x of ruisseauxVivants.X)
        if (x.p.dot(g.p) > Math.cos(0.4) && !ruisseauxVivants.duel) {
          if (M.air) {
            x.st = 'look';
            x.t = rnd(4, 8);
          } else {
            x.st = 'fuite';
            x.g = ruisseauxVivants.m.top;
            x.gn = 0;
          }
          x.sif = 5;
        }
    }
  }
  for (const m of S) {
    m.moving = 0;
    m.t -= dt;
    m.cri = Math.max(0, (m.cri || 0) - dt);
    m.up += ((m.st === 'garde' || m.st === 'boxe' ? 1 : 0) - m.up) * Math.min(1, dt * 5);
    if (m.st === 'in') {
      m.p.copy(m.tr.p);
      if (jour && !M.al && m.t <= 0) {
        m.st = 'broute';
        m.t = rnd(5, 12);
        m.tg = null;
      } else if (m.t <= 0) m.t = rnd(2, 9);
      continue;
    }
    if (m.st === 'fuite') {
      if ((m.w -= dt) > 0) continue;
      if (Animal.marcherVers(m, m.tr.p, 0.036, dt, M.ok) || m.done || (m.ft = (m.ft || 0) + dt) > 6) {
        m.done = false;
        m.ft = 0;
        m.st = 'in';
        m.t = rnd(2, 8);
      }
      continue;
    }
    if (!jour || m.p.dot(M.c) < Math.cos(0.12)) {
      m.st = 'fuite';
      m.w = rnd(0, 3);
      m.duo = null;
      continue;
    }
    if (m.st === 'garde') {
      if (m.t <= 0) {
        m.st = 'broute';
        m.t = 6;
      }
      continue;
    }
    if (m.st === 'boxe') {
      const o = m.duo;
      if (!o || (o.st !== 'boxe' && o.st !== 'versboxe') || m.t <= 0) {
        m.duo = null;
        m.st = 'broute';
        m.t = rnd(4, 9);
      } else Animal.orienter(m, o.p, Math.min(1, dt * 6));
      continue;
    }
    if (m.st === 'versboxe') {
      const o = m.duo;
      if (!o || o.duo !== m || m.t < -8) {
        m.duo = null;
        m.st = 'broute';
        m.t = 3;
        continue;
      }
      if (Sphere.distance(m.p, o.p) < (0.0125 * (m.sc + o.sc)) / 2 + 0.001) {
        m.st = o.st = 'boxe';
        m.t = o.t = rnd(5, 9);
        contemplation.evenement('boxe', m.p);
        Carnet.remarquer('boxe', m.p);
      } else Animal.marcherVers(m, o.p, 0.01, dt, M.ok);
      continue;
    }
    if (m.tg) {
      if (Animal.marcherVers(m, m.tg, 0.012, dt, M.ok) || m.done) {
        m.done = false;
        m.tg = null;
      }
    } else if (m.t <= 0) {
      const g = S.some(o => o.st === 'garde');
      if (!g && m.sc > 0.8) {
        m.st = 'garde';
        m.t = rnd(14, 26);
        continue;
      }
      const o = Math.random() < 0.25 && S.find(o => o !== m && o.st === 'broute' && !o.duo && Sphere.distance(o.p, m.p) < 0.09);
      if (o) {
        m.duo = o;
        o.duo = m;
        m.st = 'versboxe';
        m.t = 6;
        o.tg = null;
        o.t = 20;
        continue;
      }
      m.tg = Sphere.autourDe(M.c, 0.065, q => M.ok(q) && !S.some(o => o !== m && o.st !== 'in' && o.p.dot(q) > Math.cos(0.016)), 12);
      m.t = rnd(4, 11);
    }
    for (const o of S)
      if (o !== m && o.st !== 'in' && o !== m.duo && o.p.dot(m.p) > Math.cos(0.012)) {
        _ia
          .copy(m.p)
          .addScaledVector(_ib.copy(m.p).sub(o.p), dt * 1.5)
          .normalize();
        if (M.ok(_ia)) m.p.copy(_ia);
      }
  }
}
/* --- le blaireau et son locataire --- */
function alBlai(dt) {
  const b = alliances.B;
  if (!b) return;
  b.t -= dt;
  b.moving = 0;
  const nt = b.p.dot(directionDuSoleil) < -0.05,
    gel = ecosysteme.snow > 0.75;
  if (b.grn > 0 && (b.grn -= dt) <= 0) cercleDeLaVie.crotte(b, 1);
  if (b.st === 'in') {
    b.p.copy(b.home);
    if (nt && !gel && b.t <= 0) {
      b.st = 'seuil';
      b.t = 5;
      b.head.copy(b.hh);
      b.p.copy(b.home).addScaledVector(b.hh, 0.015).normalize();
      const f = betes.foxes.find(f => f.p.dot(b.home) > Math.cos(0.09));
      if (f) {
        contemplation.evenement('coloc', b.p);
        Carnet.remarquer('coloc', b.p);
        b.fx = f;
      }
    }
    return;
  }
  if (b.st === 'seuil') {
    if (b.fx) Animal.orienter(b, b.fx.p, Math.min(1, dt * 2));
    if (b.t <= 0) {
      b.st = 'va';
      b.tg = null;
      b.fx = null;
    }
    return;
  }
  if (!nt && b.st !== 'rentre') {
    b.st = 'rentre';
    b.t = 90;
  }
  if (b.st === 'rentre') {
    if (Animal.marcherVers(b, b.home, 0.02, dt, Planete.convientALaCourse) || b.p.dot(b.home) > Math.cos(0.016) || b.t <= 0) {
      b.done = false;
      b.st = 'in';
      b.t = rnd(3, 12);
    }
    return;
  }
  if (b.st === 'fouille') {
    if (Math.random() < dt * 3) lancerGerbe(0, b.p, ['#6b4a30', '#8a6442', '#5a3d26'], 2, 0.3, 0.9, 0.6, 0.04, 3);
    if (b.t <= 0) {
      if (b.w) {
        b.w.x = 1;
        b.w = null;
      }
      cercleDeLaVie.humusCe(b.p, 0.14);
      if (Math.random() < 0.25) {
        const q = Sphere.autourDe(b.p, 0.02, Planete.convientAuxFleurs, 6);
        if (q && cercleDeVie.P.length < cercleDeLaVie.piss) cePis(q);
      }
      b.nf = (b.nf || 0) + 1;
      b.st = 'va';
      b.tg = null;
      for (const v of betesDesPays.voles) if (v.st === 'out' && v.p.dot(b.p) > Math.cos(0.05)) v.st = 'flee';
    }
    return;
  }
  if (!b.tg) {
    const w = Sphere.plusProcheParmi(
        cercleDeVie.W.filter(w => !w.by && w.k > 0.4),
        b.p,
        0.2
      ),
      r = !w && cercleDeVie.R.find(r => r.b > 0.3 && r.mu > 0.8 && Sphere.distance(r.p, b.p) < 0.35);
    b.w = w || null;
    b.ro = r || null;
    b.tg = w
      ? w.p.clone()
      : r
        ? Sphere.autourDe(r.p, 0.045, Planete.convientAuxCerfs, 12)
        : Sphere.autourDe(
            b.p.dot(b.home) > Math.cos(0.35) ? b.p : b.home,
            0.1,
            q => Planete.convientAuxCerfs(q) && !Planete.estMouille(q, 0.012),
            20
          );
    b.tt = 0;
    if (!b.tg) {
      b.tg = b.home.clone();
    }
  }
  b.tt += dt;
  if (Animal.marcherVers(b, b.tg, 0.0085, dt, Planete.convientALaCourse) || b.done || b.tt > 25) {
    b.done = false;
    const lib = Planete.convientAuxFleurs(b.p);
    b.tg = null;
    if (b.ro || !lib) {
      b.t = 6;
      b.st = 'pause';
      b.ro = null;
    } else {
      b.st = 'fouille';
      b.t = rnd(3.5, 6);
      contemplation.evenement('fouille', b.p);
      Carnet.remarquer('fouille', b.p);
    }
  } else if (b.st === 'pause') {
    b.st = 'va';
  }
}
/* --- les nids de merle, et le coucou --- */

function alNourrit(m) {
  const n = alliances.N.find(n => n.m === m && n.tr === m.tr);
  if (!n || n.st !== 'petits') return;
  n.fed = (n.fed || 0) + 1;
  n.bq = 2.5;
  m.t = Math.min(m.t, rnd(3, 5));
  Animal.orienter(m, n.p, 1);
  Sons.bruit('pepie', n.p);
  if (n.cou && n.t > 25) {
    contemplation.evenement('geant', n.p);
    Carnet.remarquer('geant', n.p);
  }
}
function alNids(dt) {
  if (ecosysteme.si === 0 && ecosysteme.f > 0.04 && ecosysteme.f < 0.4 && alliances.ny !== ecosysteme.year) {
    alliances.ny = ecosysteme.year;
    const L = cercleDeVie.M.slice().sort((a, b) => b.p.dot(contemplation.vc) - a.p.dot(contemplation.vc));
    for (const m of L.slice(0, 2)) {
      const t =
        m.tr && !m.tr.dead && m.tr.amt >= 1.2 && !m.tr.sap
          ? m.tr
          : Sphere.plusProche(arbres, m.p, 0.5, t => t.amt >= 1.2 && !t.dead && !t.sap);
      if (!t || alliances.N.some(n => n.tr === t)) continue;
      const p = Sphere.decaler(t.p, 0.017 * t.s, rnd(0, TAU), new V3());
      alliances.N.push({ m, tr: t, p, h: Sphere.capAuHasard(p), st: 'oeufs', t: 0, n: 4, cou: 0, bq: 0 });
    }
  }
  for (const n of alliances.N) {
    n.t += dt * (n.st === 'petits' && Horloge.faitNuit(n.p) ? 0.25 : 1);
    if (n.st === 'petits' && ['sol', 'baies'].includes(n.m.st) && n.m.t > 7) n.m.t = 7;
    n.bq = Math.max(0, n.bq - dt);
    if (n.tr.dead || n.tr.amt < 1) n.x = 1;
    if (n.st === 'oeufs' && n.t > 55) {
      n.st = 'petits';
      n.t = 0;
      if (n.cou) n.n = 1;
      Sons.bruit('pepie', n.p);
    } else if (n.st === 'petits' && n.t > 105) {
      n.x = 1;
      lancerGerbe(0, n.p, ['#c9b48a', '#efe6d2'], 6, 0.5, 1.2, 1.2, 0.035, 0);
      if (n.cou) {
        alliances.st.coucou++;
        if (alliances.K && alliances.K.st === 'loin') {
          alliances.K.st = 'arbre';
          alliances.K.tr = n.tr;
          alliances.K.p.copy(n.p);
          alliances.K.y = alCime(n.tr);
          alliances.K.t = 4;
        }
      } else if (cercleDeVie.M.length < cercleDeLaVie.merle + 2)
        cercleDeVie.M.push(
          new Merle({
            p: n.tr.p.clone(),
            h: Sphere.capAuHasard(n.tr.p),
            tr: n.tr,
            st: 'arbre',
            t: rnd(1, 4),
            y: 0,
            id: cercleDeVie.M.length,
            fe: cercleDeVie.M.length % 2,
            ph: rnd(0, 9)
          })
        );
      else {
        const v = cercleDeVie.M.findIndex(o => o !== n.m && !o.w && o.p.dot(contemplation.vc) < 0.6);
        if (v >= 0)
          cercleDeVie.M[v] = new Merle({
            p: n.tr.p.clone(),
            h: Sphere.capAuHasard(n.tr.p),
            tr: n.tr,
            st: 'arbre',
            t: rnd(1, 4),
            y: 0,
            id: v,
            fe: v % 2,
            ph: rnd(0, 9)
          });
      }
    }
  }
  if (alliances.N.some(n => n.x)) alliances.N = alliances.N.filter(n => !n.x);
  const k = alliances.K;
  if (!k) return;
  const la = ecosysteme.si === 0 || (ecosysteme.si === 1 && ecosysteme.f < 0.55);
  k.ch = Math.max(0, (k.ch || 0) - dt);
  if (k.st === 'loin') {
    if (la && ecosysteme.f < 0.5 && ecosysteme.si === 0) {
      const t = alArbre(k, contemplation.vc, 0.5);
      if (t) {
        k.p.copy(Sphere.decaler(t.p, 0.4, rnd(0, TAU), _ia));
        k.y = Planete.rayonDuSol(k.p) + 2.5;
        k.tr = t;
        alVole(k, t.p, alCime(t), 'arbre');
      }
    }
    return;
  }
  if (k.battreEnVol(dt)) return;
  k.t -= dt;
  const nt = Horloge.faitNuit(k.p);
  if (k.st === 'nid') {
    const n = k.nid;
    if (!n || n.x || n.st !== 'oeufs') {
      k.st = 'arbre';
      k.t = 0;
      return;
    }
    const m = n.m;
    if (m.st === 'arbre' && m.tr === n.tr) {
      k.st = 'arbre';
      k.t = 0;
      k.tr = null;
      k.cd = 9;
      contemplation.evenement('chassecoucou', n.p);
      return;
    }
    if ((k.po = (k.po || 0) + dt) > 3) {
      k.po = 0;
      n.cou = 1;
      n.n = 4;
      k.fait = ecosysteme.year;
      k.st = 'arbre';
      k.t = 0;
      k.tr = null;
      contemplation.evenement('ruse', n.p);
      Carnet.remarquer('ruse', n.p);
    }
    return;
  }
  k.cd = Math.max(0, (k.cd || 0) - 0);
  if (!k.tr || k.tr.dead || k.tr.amt < 1 || (k.t <= 0 && !nt)) {
    k.cd = Math.max(0, k.cd - 1);
    if (!la) {
      k.st = 'loin';
      return;
    }
    const n =
      k.fait !== ecosysteme.year &&
      alliances.N.find(n => n.st === 'oeufs' && !n.cou && n.t > 6 && (Math.random() < 0.35 || !(n.m.st === 'arbre' && n.m.tr === n.tr)));
    if (n) {
      k.nid = n;
      k.po = 0;
      k.tr = n.tr;
      alVole(k, n.p, Planete.rayonDuSol(n.tr.p) + Dessin.cime(n.tr) + 0.03, 'nid');
      return;
    }
    const o = k.fait !== ecosysteme.year && alliances.N.find(n => n.st === 'oeufs' && !n.cou),
      t = alArbre(k, o ? o.tr.p : k.p.dot(contemplation.vc) > 0.75 ? k.p : contemplation.vc, o ? 0.2 : 0.45);
    if (t) {
      k.tr = t;
      alVole(k, t.p, alCime(t), 'arbre');
      if (o) k.court = 1;
    }
    return;
  }
  if (k.court) {
    k.court = 0;
    k.t = rnd(3, 6);
  }
  k.y = alCime(k.tr);
  if (!nt && (k.sT = (k.sT ?? 3) - dt) <= 0) {
    k.sT = rnd(9, 16);
    k.ch = 3.2;
    Sons.bruit('coucou', k.p);
    contemplation.evenement('coucou', k.p);
  }
}
/* --- la plage : tortues et crabes --- */
function alPlage(near) {
  for (let k = 0; k < 500; k++) {
    const q = k < 160 && near ? Sphere.decaler(near, rnd(0.05, 0.9), rnd(0, TAU), new V3()) : Sphere.lieuAuHasard();
    const h = Planete.altitude(q);
    if (
      h < 0.006 ||
      h > 0.02 ||
      Math.abs(q.y) > 0.72 ||
      Planete.estMouille(q, 0.03) ||
      alliances.P.some(o => o.p.dot(q) > Math.cos(0.35)) ||
      castors.some(b => b.p.dot(q) > Math.cos(0.1))
    )
      continue;
    let b = -1,
      bs = 0;
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12,
        u = Planete.altitude(Sphere.decaler(q, 0.035, a, _ia)),
        v = Planete.altitude(Sphere.decaler(q, 0.075, a, _ia)),
        w = Planete.altitude(Sphere.decaler(q, 0.13, a, _ia));
      if (u < 0.004 && v < -0.02 && w < -0.03 && u + v < bs) {
        bs = u + v;
        b = a;
      }
    }
    if (b >= 0) return { p: q.clone(), mer: Sphere.decaler(q, 0.11, b, new V3()), an: -1 };
  }
  return null;
}
const okSable = q => {
  const h = Planete.altitude(q);
  return h > -0.001 && h < 0.03 && !Planete.estMouille(q, 0.008);
};

function alCrab(dt) {
  const hiv = ecosysteme.si === 3,
    C = alliances.C,
    peur = z2Beasts().concat(
      betes.foxes,
      alliances.T.filter(t => t.st !== 'mer')
    );
  for (const c of C) {
    c.t -= dt;
    c.moving = 0;
    const nt = c.p.dot(directionDuSoleil) < -0.25 && !alliances.H.length;
    if (c.st === 'trou') {
      c.p.copy(c.tr);
      if (c.t <= 0 && !hiv && !nt && Planete.altitude(c.tr) > 0) {
        c.st = 'marche';
        c.t = rnd(1, 3);
        c.d = null;
      }
      continue;
    }
    if (c.st !== 'fuite' && (hiv || nt || Sphere.plusProcheParmi(peur, c.p, 0.035))) {
      c.st = 'fuite';
      c.t = 8;
      c.hal = 0;
    }
    const pas = (d, sp) => {
        c.d = c.d || Sphere.capAuHasard(c.p);
        c.d.lerp(d, Math.min(1, dt * 9));
        c.d.addScaledVector(c.p, -c.p.dot(c.d)).normalize();
        _ib
          .copy(c.p)
          .addScaledVector(c.d, sp * dt)
          .normalize();
        if (Planete.altitude(_ib) > -0.004) {
          c.p.copy(_ib);
          c.moving = 1;
          return true;
        }
        return false;
      },
      vers = (p, sp) => {
        _ia.copy(p).addScaledVector(c.p, -p.dot(c.p));
        return _ia.lengthSq() < 1e-10 || pas(_ia.normalize(), sp);
      };
    if (c.st !== 'fuite')
      for (const o of C)
        if (o !== c && o.st !== 'trou' && o.p.dot(c.p) > Math.cos(0.0125)) {
          _ia.copy(c.p).sub(o.p);
          if (_ia.lengthSq() < 1e-12) _ia.copy(Sphere.capAuHasard(c.p));
          _ib
            .copy(c.p)
            .addScaledVector(_ia.normalize(), dt * 0.012)
            .normalize();
          if (okSable(_ib)) c.p.copy(_ib);
        }
    if (c.st === 'fuite') {
      if (Sphere.distance(c.p, c.tr) < 0.002 || c.t <= 0) {
        c.st = 'trou';
        c.t = rnd(4, 14);
      } else vers(c.tr, 0.034);
      continue;
    }
    if (c.st === 'butin') {
      vers(c.tr, 0.012);
      if (Sphere.distance(c.p, c.tr) < 0.003 || c.t <= 0) {
        c.st = 'trou';
        c.t = rnd(25, 40);
      }
      continue;
    }
    const x =
      alliances.H.length &&
      Sphere.plusProche(
        alliances.H,
        c.p,
        0.03,
        x => x.st === 'court' && !(x.mo > 0) && !C.some(o => o !== c && o.vis === x && o.st === 'marche')
      );
    c.vis = x || null;
    if (x && !(c.hal > 0)) {
      vers(x.p, 0.0075);
      if (Sphere.distance(c.p, x.p) < 0.0045) {
        if (Math.random() < 0.3) {
          x.st = 'pris';
          x.by = c;
          c.st = 'butin';
          c.t = 14;
          alliances.st.pris++;
        } else {
          c.hal = rnd(8, 16);
          Animal.faireTourner(x, rnd(-1, 1));
        }
      }
      continue;
    }
    c.hal = Math.max(0, (c.hal || 0) - dt);
    if (c.st === 'signe') {
      let s = 0,
        n = 0;
      for (const o of C)
        if (o !== c && o.st === 'signe' && o.b === c.b) {
          s += Math.sin((o.w - c.w) * TAU);
          n++;
        }
      c.w += dt * (0.42 * c.f + (n ? (0.22 * s) / n : 0));
      if (c.t <= 0) {
        c.st = 'marche';
        c.t = rnd(3, 8);
      }
      continue;
    }
    if (!c.tg || c.t <= 0) {
      if (Math.random() < 0.55 && Sphere.distance(c.p, c.tr) < 0.03) {
        c.st = 'signe';
        c.t = rnd(12, 26);
        c.w = Math.random();
        continue;
      }
      c.tg = Sphere.autourDe(c.tr, 0.024, okSable, 8) || c.tr;
      c.t = rnd(3, 7);
    }
    if (!vers(c.tg, 0.0095) || Sphere.distance(c.p, c.tg) < 0.0025) {
      c.tg = null;
      c.t = Math.min(c.t, rnd(0.3, 1));
      if (Math.random() < 0.5) {
        c.st = 'pince';
        c.st = 'marche';
      }
    }
  }
  if ((alliances.sy = (alliances.sy || 0) - dt) <= 0) {
    alliances.sy = 1;
    for (const b of alliances.P) {
      const S = C.filter(c => c.b === b && c.st === 'signe');
      if (S.length < 4) continue;
      const x = S.reduce((s, c) => s + Math.cos(c.w * TAU), 0),
        y = S.reduce((s, c) => s + Math.sin(c.w * TAU), 0);
      b.r = Math.hypot(x, y) / S.length;
      if (b.r > 0.88 && !(b.sc > T)) {
        b.sc = T + 45;
        contemplation.evenement('salut', b.p);
        Carnet.remarquer('salut', b.p);
      }
    }
  }
}
/* --- pucerons, fourmis et coccinelles, sur les ronces --- */
function alPuc(dt) {
  for (const r of cercleDeVie.R) {
    if (r.k < 0.5) {
      r.pu = 0;
      continue;
    }
    const ok = ecosysteme.si < 2 || (ecosysteme.si === 2 && ecosysteme.f < 0.4);
    r.pu = clamp((r.pu ?? Math.random() * 0.6) + (ok ? 0.012 : -0.05) * dt * (r.ga > 0.5 ? 1.6 : 1), 0, 1);
    r.gT = (r.gT || 0) - dt;
    if (r.gT <= 0) {
      r.gT = 6;
      r.nid = Sphere.plusProche(vieDesFourmis.nests, r.p, 0.55, () => true);
    }
    const g = r.nid && r.pu > 0.25 && !Horloge.faitNuit(r.p) ? 1 : 0;
    r.ga = (r.ga || 0) + (g - (r.ga || 0)) * Math.min(1, dt * 0.12);
  }
  const hiv = ecosysteme.si === 3 || (ecosysteme.si === 2 && ecosysteme.f > 0.75);
  for (const x of alliances.X) {
    x.t -= dt;
    if (x.st === 'vole') {
      x.k = Math.min(1, x.k + dt / x.dur);
      x.p.copy(x.f).lerp(x.to, x.k).normalize();
      x.y = lerp(x.y0, x.y1, x.k) + 0.35 * Math.sin(Math.PI * x.k);
      if (x.k >= 1) {
        x.st = x.nx;
        x.t = rnd(12, 28);
      }
      continue;
    }
    const va = (to, y, nx) => {
      x.f = x.p.clone();
      x.to = to.clone();
      x.y0 = x.y;
      x.y1 = y;
      x.k = 0;
      x.nx = nx;
      x.st = 'vole';
      x.dur = 1 + Sphere.distance(x.p, to) / 0.1;
    };
    if (hiv) {
      if (x.st !== 'hiver') {
        const l = cercleDeVie.L.find(l => l.on),
          t = l ? l.q[1] : alliances.hb || (alliances.hb = (Sphere.plusProche(arbres, x.p, 1, t => t.amt >= 2 && !t.dead) || x).p.clone());
        alliances.hv = l ? null : 1;
        va(Sphere.decaler(t, l ? 0.003 : 0.0085, x.id * 1.05, _ia), Planete.rayonDuSol(t) + (l ? 0.13 : 0.1 + 0.03 * (x.id % 3)), 'hiver');
        x.r = null;
      }
      continue;
    }
    if (x.st === 'hiver') {
      x.st = 'ronce';
      x.t = rnd(0, 20);
      x.r = null;
    }
    const r = x.r;
    if (!r || r.x || !cercleDeVie.R.includes(r) || r.pu < 0.06 || x.t <= 0) {
      const n = cercleDeVie.R.filter(o => o !== r && o.k > 0.6 && o.pu > 0.15 && Sphere.distance(o.p, x.p) < 1.4).sort(
        (a, b) => Sphere.distance(a.p, x.p) - Sphere.distance(b.p, x.p)
      )[Math.random() < 0.7 ? 0 : 1];
      if (n) {
        x.r = n;
        x.a = rnd(0, TAU);
        x.e = 0.7;
        va(n.p, Planete.rayonDuSol(n.p) + 0.2, 'ronce');
      } else x.t = 9;
      continue;
    }
    x.a += dt * 0.35 * Math.sin(T * 0.3 + x.id * 2);
    x.e = 0.62 + 0.35 * Math.sin(T * 0.17 + x.id);
    if (r.ga > 0.55) {
      x.gu = (x.gu || 0) + dt;
      if (x.gu > 4) {
        x.gu = 0;
        x.t = 0;
        r.fur = 2;
        if (!(r.gc > T)) {
          r.gc = T + 30;
          contemplation.evenement('garde', r.p);
          Carnet.remarquer('garde', r.p);
        }
      }
    } else {
      x.gu = 0;
      r.pu = Math.max(0, r.pu - dt * 0.022);
      if (Math.random() < dt * 0.02) contemplation.evenement('coccinelle', r.p);
    }
  }
  for (const r of cercleDeVie.R) if (r.fur > 0) r.fur -= dt;
}
/* --- départ et simulation --- */
function alStart() {
  alReset();
  if (!cercleDeVie.on) return;
  alliances.on = 1;
  alliances.D = [];
  for (let i = 0; i < alliancesEtRuses.geai; i++) {
    const j = new Geai({
      p: contemplation.vc.clone(),
      h: Sphere.capAuHasard(contemplation.vc),
      st: 'arbre',
      t: rnd(3, 12),
      y: 0,
      id: i,
      ph: rnd(0, 9)
    });
    const t = alArbre(j, contemplation.vc, i < 2 ? 0.4 : 1.2);
    if (!t) break;
    j.tr = t;
    j.p.copy(t.p);
    j.y = alCime(t);
    alliances.J.push(j);
  }
  {
    const q =
      Sphere.autourDe(
        contemplation.vc,
        0.9,
        q => Planete.convientAuxCerfs(q) && Planete.bruitDeForet(q) > 0.04 && Planete.pente(q) < 0.6,
        200
      ) || Sphere.chercherLieu(Planete.convientAuxCerfs);
    if (q)
      alliances.L = new Lynx({
        p: q.clone(),
        vp: q.clone(),
        head: Sphere.capAuHasard(q),
        home: q.clone(),
        st: 'rode',
        t: 0,
        tg: null,
        cd: rnd(5, 20),
        sc: 1.12,
        ph: rnd(0, 9)
      });
  }
  alliancesEtRuses.commencerMarmottes();
  {
    const f = betes.foxes[0],
      ok = q => Planete.convientAuxCerfs(q) && Planete.estLibrePourPousser(q) && !vgBusy(q) && Planete.pente(q) < 0.5,
      q = (f && Sphere.autourDe(f.hc, 0.07, ok, 120)) || Sphere.chercherLieu(ok, 200, contemplation.vc, 0.6);
    if (q) {
      alliances.B = new Blaireau({
        p: q.clone(),
        vp: q.clone(),
        home: q.clone(),
        head: Sphere.capAuHasard(q),
        hh: Sphere.capAuHasard(q),
        st: 'in',
        t: 2,
        sc: 1.18,
        ph: rnd(0, 9)
      });
      if (f) {
        const d = Sphere.autourDe(q, 0.03, q => Planete.convientAuxCerfs(q) && q.dot(alliances.B.home) < Math.cos(0.02), 20);
        if (d) f.hc = d;
      }
    }
  }
  alliances.K = new Coucou({ p: contemplation.vc.clone(), h: Sphere.capAuHasard(contemplation.vc), st: 'loin', t: 0, y: 0, ph: 0 });
  for (let i = 0; i < 2; i++) {
    const b = alPlage(contemplation.vc);
    if (!b) continue;
    alliances.P.push(b);
    const q = Sphere.autourDe(b.mer, 0.08, q => Planete.altitude(q) < -0.02, 30) || b.mer;
    alliances.T.push(new Tortue({ p: q.clone(), h: Sphere.capAuHasard(q), b, st: 'mer', t: 0, ph: rnd(0, 9), id: i, br: 0 }));
    for (let k = 0; k < alliancesEtRuses.crabe / 2; k++) {
      const t = Sphere.placeLibre(
        b.p,
        0.055,
        q => Planete.altitude(q) > 0.003 && Planete.altitude(q) < 0.017 && okSable(q),
        alliances.C.map(c => c.tr),
        0.012,
        40
      );
      if (t)
        alliances.C.push({
          p: t.clone(),
          tr: t.clone(),
          b,
          st: 'trou',
          t: rnd(0, 6),
          w: Math.random(),
          f: rnd(0.88, 1.14),
          id: alliances.C.length,
          ph: rnd(0, 9),
          s: rnd(0.85, 1.15),
          g: Math.random() < 0.5 ? 1 : -1
        });
    }
  }
  for (let i = 0; i < alliancesEtRuses.cocc; i++) {
    const r = pick(cercleDeVie.R);
    if (r)
      alliances.X.push({ id: i, r, p: r.p.clone(), y: Planete.rayonDuSol(r.p) + 0.2, st: 'ronce', t: rnd(5, 25), a: rnd(0, TAU), e: 0.7 });
  }
}
function alSim(dt) {
  if (!alliances.on || relief.play) return;
  if ((alliances.dT = (alliances.dT || 0) - dt) <= 0) {
    alliances.dT = 0.5;
    alliances.D = [
      ...(alliances.L && !['dort', 'fuite'].includes(alliances.L.st) ? [alliances.L] : []),
      ...(z2Hunting() ? betes.wolves : []),
      ...betes.foxes.filter(f => f.st === 'chase' || f.st === 'stalk')
    ];
  }
  if (alliances.onde && (alliances.onde.t += dt) > 1.6) alliances.onde = null;
  alliancesEtRuses.vivreGeai(dt);
  alLyn(dt);
  alMarm(dt);
  alBlai(dt);
  alNids(dt);
  alliancesEtRuses.vivreTortues(dt);
  alCrab(dt);
  if ((alliances.tk += dt) > 0.25) {
    alPuc(alliances.tk);
    alliances.tk = 0;
  }
  for (const x of ruisseauxVivants.X) if (x.sif > 0) x.sif -= dt;
  for (const b of alliances.P)
    if (Planete.altitude(b.p) < 0 && !alliances.O.some(o => o.b === b) && !alliances.H.length) {
      const n = alPlage(b.p);
      if (n) {
        b.p.copy(n.p);
        b.mer.copy(n.mer);
        for (const c of alliances.C)
          if (c.b === b) {
            const t = Sphere.autourDe(b.p, 0.05, q => Planete.altitude(q) > 0.003 && okSable(q), 20);
            if (t) {
              c.tr.copy(t);
              c.p.copy(t);
              c.st = 'trou';
            }
          }
      } else break;
    }
}
/* --- maillages --- */
const LYA = '#c9965a',
  LYB = '#efe0c6',
  LYD = '#3b2a1e';
const alLyM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.092, 10, 8), LYA, Forme.placeSimple(0, 0.225, 0, 0.82, 0.85, 1.55)],
    [Forme.sphere(0.07, 8, 6), LYB, Forme.placeSimple(0, 0.195, 0.02, 0.8, 0.7, 1.5)],
    ...[
      [0.05, 0.27, 0.05],
      [-0.05, 0.265, 0.02],
      [0.045, 0.28, -0.06],
      [-0.05, 0.275, -0.07],
      [0.012, 0.3, -0.01],
      [-0.02, 0.298, 0.06]
    ].map(([x, y, z]) => [Forme.sphere(0.014, 5, 4), LYD, Forme.placeSimple(x, y, z, 0.8, 0.5, 1.1)]),
    [Forme.sphere(0.06, 9, 7), LYA, Forme.placeSimple(0, 0.325, 0.16, 1.05, 0.95, 1)],
    [Forme.sphere(0.032, 7, 5), LYB, Forme.placeSimple(0, 0.305, 0.205, 1.1, 0.75, 0.9)],
    [Forme.sphere(0.01, 5, 4), '#7a3f36', Forme.placeSimple(0, 0.318, 0.236)],
    [Forme.cone(0.026, 0.06, 4), LYA, Forme.placeSimple(0.04, 0.385, 0.15)],
    [Forme.cone(0.026, 0.06, 4), LYA, Forme.placeSimple(-0.04, 0.385, 0.15)],
    [Forme.cone(0.007, 0.05, 4), LYD, Forme.placeSimple(0.043, 0.425, 0.15)],
    [Forme.cone(0.007, 0.05, 4), LYD, Forme.placeSimple(-0.043, 0.425, 0.15)],
    [Forme.cone(0.022, 0.06, 4), LYB, Forme.placeSimple(0.052, 0.29, 0.165, 1, 1, 0.6, Math.PI)],
    [Forme.cone(0.022, 0.06, 4), LYB, Forme.placeSimple(-0.052, 0.29, 0.165, 1, 1, 0.6, Math.PI)],
    ...Forme.yeux(0.027, 0.336, 0.208, 0.011),
    ...legs4(0.019, 0.17, 0.045, 0.085, LYA),
    [Forme.cylindre(0.017, 0.02, 0.06, 6), LYA, Forme.placeSimple(0, 0.265, -0.155, 1, 1, 1, -0.9)],
    [Forme.sphere(0.02, 6, 5), LYD, Forme.placeSimple(0, 0.285, -0.185)]
  ]),
  1,
  0.01
);
rigUp(alLyM, 'BBBBBBBB' + 'HHHOOOOHH' + 'H'.repeat(Forme.yeux(0.027, 0.336, 0.208, 0.011).length) + 'LLLLTT', {
  cou: [0.06, 0.048],
  n: [0.27, 0.11],
  h: [0.325, 0.15],
  hip: 0.18,
  t: [0.25, -0.13],
  tl: 0.05,
  k: 0.4,
  l: 0.085
});
const BLG = '#8d8f94',
  BLN = '#232428',
  alBlM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.095, 10, 8), BLG, Forme.placeSimple(0, 0.125, -0.01, 1, 0.78, 1.5)],
      [Forme.sphere(0.075, 8, 6), BLN, Forme.placeSimple(0, 0.09, 0, 1, 0.6, 1.5)],
      [Forme.sphere(0.046, 9, 7), '#f4f1e8', Forme.placeSimple(0, 0.135, 0.155, 1, 0.88, 1.35)],
      [Forme.sphere(0.02, 7, 5), '#f4f1e8', Forme.placeSimple(0, 0.12, 0.215, 1, 0.85, 1.3)],
      [Forme.sphere(0.0105, 5, 4), '#15151a', Forme.placeSimple(0, 0.124, 0.242)],
      [Forme.sphere(0.036, 7, 5), BLN, Forme.placeSimple(0.0215, 0.15, 0.162, 0.4, 0.6, 2)],
      [Forme.sphere(0.036, 7, 5), BLN, Forme.placeSimple(-0.0215, 0.15, 0.162, 0.4, 0.6, 2)],
      [Forme.cone(0.0145, 0.032, 5), '#f4f1e8', Forme.placeSimple(0.037, 0.176, 0.12, 1, 1, 0.7, 0, 0, -0.35)],
      [Forme.cone(0.0145, 0.032, 5), '#f4f1e8', Forme.placeSimple(-0.037, 0.176, 0.12, 1, 1, 0.7, 0, 0, 0.35)],
      [Forme.sphere(0.0068, 5, 4), '#ffffff', Forme.placeSimple(0.034, 0.156, 0.192)],
      [Forme.sphere(0.0068, 5, 4), '#ffffff', Forme.placeSimple(-0.034, 0.156, 0.192)],
      ...legs4(0.021, 0.085, 0.05, 0.08, BLN),
      [Forme.cone(0.022, 0.07, 5), '#c9cbd0', Forme.placeSimple(0, 0.13, -0.17, 1, 1, 1, -Math.PI / 2 - 0.2)]
    ]),
    1,
    0.01
  );
rigUp(alBlM, 'BBHHHHHOOHHLLLLT', {
  cou: [0.05, 0.04, 0.02],
  n: [0.13, 0.09],
  h: [0.14, 0.13],
  hip: 0.09,
  t: [0.13, -0.13],
  tl: 0.06,
  k: 0.4,
  l: 0.042
});
const MAA = '#a87a4c',
  MAB = '#d9b27c',
  MAD = '#4a3322',
  alMaM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.055, 9, 7), MAA, Forme.placeSimple(0, 0.06, -0.01, 1, 0.9, 1.45)],
      [Forme.sphere(0.043, 8, 6), MAB, Forme.placeSimple(0, 0.045, 0.01, 0.95, 0.8, 1.45)],
      [Forme.sphere(0.036, 8, 6), MAA, Forme.placeSimple(0, 0.095, 0.07, 1, 0.92, 1.15)],
      [Forme.sphere(0.02, 6, 5), '#e6d3b0', Forme.placeSimple(0, 0.085, 0.103, 1, 0.8, 0.8)],
      [Forme.sphere(0.0068, 5, 4), '#20150f', Forme.placeSimple(0, 0.092, 0.12)],
      [Forme.boite(0.012, 0.011, 0.005), '#ffffff', Forme.placeSimple(0, 0.073, 0.115)],
      [Forme.sphere(0.0085, 5, 4), '#111111', Forme.placeSimple(0.022, 0.105, 0.088)],
      [Forme.sphere(0.0085, 5, 4), '#111111', Forme.placeSimple(-0.022, 0.105, 0.088)],
      [Forme.sphere(0.0032, 4, 3), '#ffffff', Forme.placeSimple(0.025, 0.108, 0.094)],
      [Forme.sphere(0.0032, 4, 3), '#ffffff', Forme.placeSimple(-0.025, 0.108, 0.094)],
      [Forme.sphere(0.011, 5, 4), MAD, Forme.placeSimple(0.026, 0.122, 0.055, 0.7, 1, 0.6)],
      [Forme.sphere(0.011, 5, 4), MAD, Forme.placeSimple(-0.026, 0.122, 0.055, 0.7, 1, 0.6)],
      [Forme.cylindre(0.011, 0.012, 0.045, 5), MAD, Forme.placeSimple(0.032, 0.022, 0.045)],
      [Forme.cylindre(0.011, 0.012, 0.045, 5), MAD, Forme.placeSimple(-0.032, 0.022, 0.045)],
      [Forme.cylindre(0.013, 0.014, 0.04, 5), MAA, Forme.placeSimple(0.034, 0.02, -0.055)],
      [Forme.cylindre(0.013, 0.014, 0.04, 5), MAA, Forme.placeSimple(-0.034, 0.02, -0.055)],
      [Forme.sphere(0.017, 6, 5), MAD, Forme.placeSimple(0, 0.05, -0.115, 0.9, 0.7, 2.2)]
    ]),
    7,
    0.008
  );
const alHoM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.1, 12, 6), '#8a6442', Forme.placeSimple(0, 0, 0, 1.05, 0.5, 1.05)],
    [Forme.sphere(0.06, 10, 6), '#6f4e32', Forme.placeSimple(0.07, 0.008, -0.05, 1, 0.5, 1)],
    [Forme.sphere(0.046, 10, 6), '#1c120b', Forme.placeSimple(0, 0.018, 0.068, 1.05, 0.8, 0.6, -0.5)]
  ]),
  5,
  0.009
);

const alGeM = alliancesEtRuses.oiseaux('#cf9a86', '#e3b9a6', 0.06, [
    [Forme.boite(0.008, 0.012, 0.024), '#17171c', Forme.placeSimple(0.018, 0.077, 0.057)],
    [Forme.boite(0.008, 0.012, 0.024), '#17171c', Forme.placeSimple(-0.018, 0.077, 0.057)],
    [Forme.cone(0.015, 0.032, 5), '#c08a78', Forme.placeSimple(0, 0.112, 0.022, 1, 1, 1, -0.7)],
    [Forme.boite(0.028, 0.006, 0.016), '#f6f3ea', Forme.placeSimple(0, 0.062, -0.04)]
  ]),
  alKoM = alliancesEtRuses.oiseaux('#8e9aa8', '#f1efe8', 0.095, null);
const alGL = alliancesEtRuses.ondeGravite(1),
  alGR = alliancesEtRuses.ondeGravite(-1),
  alKW = s => Forme.enNombre(Forme.assembler([[Forme.boite(0.08, 0.006, 0.04), '#76828f', Forme.placeSimple(s * 0.04, 0, -0.004)]]), 1),
  alKL = alKW(1),
  alKR = alKW(-1);
const alNiM = Forme.enNombreAvecContour(
    Forme.assembler([
      [new THREE.TorusGeometry(0.05, 0.02, 6, 12), '#8a6a40', Forme.placeSimple(0, 0.015, 0, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.05, 9, 5), '#6e5230', Forme.placeSimple(0, 0.004, 0, 1, 0.3, 1)],
      [Forme.cylindre(0.004, 0.004, 0.1, 4), '#a8854f', Forme.placeSimple(0.03, 0.024, 0.03, 1, 1, 1, 1.3)],
      [Forme.cylindre(0.004, 0.004, 0.1, 4), '#a8854f', Forme.placeSimple(-0.035, 0.022, -0.01, 1, 1, 1, 1.7)]
    ]),
    2,
    0.006
  ),
  alOeM = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.013, 7, 6), '#ffffff', Forme.placeSimple(0, 0.012, 0, 0.85, 1.15, 0.85)]]),
    10,
    0.004
  ),
  alPoM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 7, 6), '#ffffff', Forme.placeSimple(0, 0.012, 0, 1, 1.15, 1)],
      [Forme.sphere(0.0145, 7, 5), '#ffffff', Forme.placeSimple(0, 0.038, 0.004)],
      [Forme.cone(0.011, 0.02, 5), '#ffb02e', Forme.placeSimple(0, 0.054, 0.01, 1, 1, 0.8, Math.PI + 0.35)],
      [Forme.sphere(0.0035, 4, 3), '#111111', Forme.placeSimple(0.011, 0.042, 0.009)],
      [Forme.sphere(0.0035, 4, 3), '#111111', Forme.placeSimple(-0.011, 0.042, 0.009)]
    ]),
    8,
    0.005
  );
const alToM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 12, 7), '#ffffff', Forme.placeSimple(0, 0.035, 0, 0.9, 0.45, 1.12)],
      [Forme.sphere(0.09, 10, 5), '#efe2b8', Forme.placeSimple(0, 0.022, 0, 0.92, 0.28, 1.12)],
      ...[
        [0, 0.035],
        [0, -0.045],
        [0.045, -0.005],
        [-0.045, -0.005]
      ].map(([x, z]) => [Forme.sphere(0.026, 6, 4), '#c8c0a8', Forme.placeSimple(x, 0.066 - Math.abs(x) * 0.22, z, 1, 0.45, 1)]),
      [Forme.sphere(0.032, 8, 6), '#cfe0a8', Forme.placeSimple(0, 0.04, 0.135, 0.9, 0.85, 1.15)],
      [Forme.sphere(0.006, 5, 4), '#111111', Forme.placeSimple(0.021, 0.05, 0.152)],
      [Forme.sphere(0.006, 5, 4), '#111111', Forme.placeSimple(-0.021, 0.05, 0.152)]
    ]),
    26,
    0.008
  ),
  alToF = Forme.enNombre(
    Forme.assembler([[Forme.sphere(0.05, 7, 5), '#ffffff', Forme.placeSimple(0.045, 0, -0.012, 1.25, 0.16, 0.5)]]),
    104
  );
const alCrM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 9, 6), '#ffffff', Forme.placeSimple(0, 0.024, 0, 1.25, 0.62, 0.9)],
      [Forme.cylindre(0.003, 0.003, 0.022, 4), '#ffd9b0', Forme.placeSimple(0.01, 0.045, 0.016)],
      [Forme.cylindre(0.003, 0.003, 0.022, 4), '#ffd9b0', Forme.placeSimple(-0.01, 0.045, 0.016)],
      [Forme.sphere(0.006, 5, 4), '#111111', Forme.placeSimple(0.01, 0.057, 0.016)],
      [Forme.sphere(0.006, 5, 4), '#111111', Forme.placeSimple(-0.01, 0.057, 0.016)],
      ...[-1, 1].flatMap(s =>
        [-0.018, -0.004, 0.011].map(z => [
          Forme.cylindre(0.0028, 0.0028, 0.036, 4),
          '#ffffff',
          MR(s * 0.044, 0.014, z, 1, 1, 1, 0, 0).multiply(new THREE.Matrix4().makeRotationZ(s * 0.9))
        ])
      )
    ]),
    14,
    0.006
  ),
  alCrP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.004, 0.005, 0.03, 5), '#ffffff', Forme.placeSimple(0, 0.012, 0)],
      [Forme.sphere(0.016, 7, 5), '#fff3df', Forme.placeSimple(0, 0.034, 0, 0.75, 1.15, 0.6)],
      [Forme.cone(0.0055, 0.02, 4), '#ffffff', Forme.placeSimple(0.006, 0.056, 0)],
      [Forme.cone(0.004, 0.015, 4), '#ffffff', Forme.placeSimple(-0.006, 0.052, 0)]
    ]),
    28,
    0.005
  ),
  alTrM = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.024, 9, 5), '#c9ab6a', Forme.placeSimple(0, 0, 0, 1.2, 0.3, 1.2)],
      [Forme.sphere(0.014, 8, 5), '#4a3820', Forme.placeSimple(0, 0.005, 0, 1, 0.22, 1)]
    ]),
    14
  );
const alCoM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.017, 9, 6), '#d8261c', Forme.placeSimple(0, 0.006, 0, 1, 0.72, 1.12)],
      [Forme.sphere(0.0085, 6, 5), '#17151a', Forme.placeSimple(0, 0.006, 0.018)],
      [Forme.boite(0.0018, 0.003, 0.028), '#17151a', Forme.placeSimple(0, 0.0185, -0.002)],
      ...[
        [0.008, 0.006],
        [-0.008, 0.006],
        [0.009, -0.007],
        [-0.009, -0.007]
      ].map(([x, z]) => [Forme.sphere(0.0036, 5, 4), '#17151a', Forme.placeSimple(x, 0.0165, z, 1, 0.5, 1)])
    ]),
    6,
    0.004
  ),
  alCoW = Forme.enNombre(
    Forme.assembler([[Forme.boite(0.034, 0.002, 0.016), '#e8eef4', Forme.placeSimple(0.02, 0, -0.003)]]),
    12,
    new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.65 })
  ),
  alPuM = Forme.enNombre(Forme.assembler([[Forme.sphere(0.0065, 5, 4), '#8fd14f', Forme.placeSimple(0, 0.003, 0, 0.85, 0.8, 1.25)]]), 160),
  alFoM = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0065, 5, 4), '#3a1f16', Forme.placeSimple(0, 0.005, -0.009, 0.9, 0.85, 1.2)],
      [Forme.sphere(0.0048, 5, 4), '#4a281c', Forme.placeSimple(0, 0.005, 0.001)],
      [Forme.sphere(0.0055, 5, 4), '#3a1f16', Forme.placeSimple(0, 0.006, 0.01)]
    ]),
    40
  ),
  alGlM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.009, 7, 5), '#b98a3e', Forme.placeSimple(0, 0, 0, 0.85, 1.2, 0.85)],
      [Forme.sphere(0.0095, 7, 4), '#6f5230', Forme.placeSimple(0, 0.007, 0, 0.95, 0.55, 0.95)]
    ]),
    alliancesEtRuses.geai,
    0.003
  );
const alCol = ceC('#5f8f52', '#8a6b3c', '#46604a', '#e2553a', '#3a6fc4', '#f0a23c', '#7fc4b8', '#c9a28a', '#8c98a6', '#cfe0a8'),
  alAll = [
    alLyM,
    alBlM,
    alMaM,
    alHoM,
    alGeM,
    alKoM,
    alGL,
    alGR,
    alKL,
    alKR,
    alNiM,
    alOeM,
    alPoM,
    alToM,
    alToF,
    alCrM,
    alCrP,
    alTrM,
    alCoM,
    alCoW,
    alPuM,
    alFoM,
    alGlM
  ],
  alOnM = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.02, 5, 40),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })
  );
alOnM.visible = false;
scene.add(alOnM);
function alFrame(rdt, now) {
  for (const m of alAll) m.count = 0;
  alOnM.visible = false;
  if (!alliances.on || relief.play) return;
  const vc = contemplation.vc,
    cv = Math.cos(0.8),
    see = p => p.dot(vc) > cv && !Regard.estCache(p),
    put = (m, c) => {
      const i = m.count;
      if (i >= m.instanceMatrix.count) return -1;
      m.setMatrixAt(i, _zM);
      if (c) m.setColorAt(i, c);
      m.count++;
      return i;
    },
    loc = (x, y, z, s, c, m, ry = 0, rx = 0, rz = 0) => {
      const i = m.count;
      if (i >= m.instanceMatrix.count) return;
      _zW.compose(_ka.set(x, y, z), _kq.setFromEuler(_ke.set(rx, ry, rz)), _kb.set(s, s, s));
      m.setMatrixAt(i, _zR.multiplyMatrices(_zM, _zW));
      if (c) m.setColorAt(i, c);
      m.count++;
    };
  const o = alliances.onde;
  if (o && see(o.p)) {
    alOnM.visible = true;
    const k = o.t / 1.6;
    alOnM.position.copy(o.p).multiplyScalar(o.y + 0.1);
    alOnM.quaternion.setFromUnitVectors(_ic.set(0, 0, 1), o.p);
    alOnM.scale.setScalar(0.15 + 1.5 * k);
    alOnM.material.opacity = 0.5 * (1 - k);
  }
  const L = alliances.L;
  if (L) {
    Dessin.suivreLeSol(L.vp, L.p, Math.min(1, rdt * 7));
    if (see(L.vp)) {
      const dort = L.st === 'dort',
        bas = L.st === 'rampe',
        as = ['affut0', 'affut1', 'toilette'].includes(L.st) && (gjFace(L.p, L.head), true),
        mg = L.st === 'mange',
        go = L.st === 'bond' || L.st === 'fuite',
        r = gestes.etape(L, rdt, 0.18 * L.sc, {
          g: go ? 1 : 0,
          as: as ? 1 : 0,
          f: dort ? 1 : bas ? 0.5 : 0,
          h: dort ? 0.55 : bas ? 0.4 : mg ? 1.25 + 0.12 * Math.sin(now * 6) : L.st === 'toilette' ? 0.5 + 0.2 * Math.sin(now * 5) : 0.05,
          y: dort ? 1.3 : L.st === 'toilette' ? 0.7 : go || bas || mg ? 0 : Dessin.regardVague(now, L.ph, 0.8),
          tp: -0.1
        });
      Dessin.repereEn(
        L.vp,
        Dessin.tourDeFace(L.vp, L.head),
        Planete.rayonDuSol(L.vp) - r.f * 0.13 * L.sc + (go ? Math.abs(Math.sin(r.ph * 0.5)) * 0.07 : 0),
        L.sc,
        0,
        0,
        0,
        dort ? 1 + 0.03 * Math.sin(now * 1.3) : 1
      );
      gestesJustes.poserEn(alLyM, 0, r, bas ? 0.5 * Math.sin(now * 6) : 0.25 * Math.sin(now * 1.2));
      put(alLyM);
    }
  }
  const B = alliances.B;
  if (B) {
    if (see(B.home)) {
      Dessin.repereEn(B.home, B.hh, Planete.rayonDuSol(B.home), 1.5);
      put(alHoM);
    }
    Dessin.suivreLeSol(B.vp, B.p, Math.min(1, rdt * 7));
    if (B.st !== 'in' && see(B.vp)) {
      const f = B.st === 'fouille',
        r = gestes.etape(B, rdt, 0.09 * B.sc, {
          h: f ? 0.75 + 0.25 * Math.sin(now * 9) : B.st === 'seuil' ? -0.2 : 0.2,
          y: f ? 0.3 * Math.sin(now * 4) : Dessin.regardVague(now, B.ph, 0.5),
          f: 0
        });
      Dessin.repereEn(
        B.vp,
        Dessin.tourDeFace(B.vp, B.head),
        Planete.rayonDuSol(B.vp),
        B.sc,
        f ? 0.16 : 0,
        B.moving ? 0.09 * Math.sin(r.ph) : f ? 0.06 * Math.sin(now * 13) : 0
      );
      gestesJustes.poserEn(alBlM, 0, r, 0.2 * Math.sin(now * 2));
      put(alBlM);
    } else B.vp.copy(B.p);
  }
  const Mm = alliances.M;
  if (Mm && Mm.c.dot(vc) > Math.cos(0.9)) {
    for (const t of Mm.T)
      if (see(t.p)) {
        Dessin.repereEn(t.p, Dessin.tourDeFace(t.p, t.h), Planete.rayonDuSol(t.p), 0.95);
        put(alHoM);
      }
    for (const m of Mm.S) {
      if (m.st === 'in' || !see(m.p)) continue;
      const mv = m.moving,
        bx = m.st === 'boxe' ? Math.sin(now * 7 + m.id) : 0;
      m.ry =
        (m.ry || 0) +
        ((m.st === 'garde' ? Math.sin(Dessin.parPaliers(now * 0.5 + m.ph) * 2.7) * 1.1 : 0) - (m.ry || 0)) * Math.min(1, rdt * 4);
      Dessin.repereEn(
        m.p,
        Dessin.tourDeFace(m.p, m.head),
        Planete.rayonDuSol(m.p) + m.up * 0.035 * m.sc + (mv ? Math.abs(Math.sin(now * 13 + m.ph)) * 0.028 : 0),
        1.35 * m.sc,
        -1.15 * m.up + (m.st === 'broute' && !mv ? 0.18 + 0.08 * Math.sin(now * 7 + m.ph) : 0) + bx * 0.16 - (m.cri > 0 ? 0.2 : 0),
        bx * 0.1,
        m.ry * m.up
      );
      put(alMaM);
    }
  }
  const ail = (B2, l, r, m, a, ferme, y) => {
    const i = B2.count - 1;
    if (i < 0) return;
    Dessin.aile(l, i, 1, a, y, ferme);
    Dessin.aile(r, i, -1, a, y, ferme);
    l.count = r.count = B2.count;
  };
  for (const j of alliances.J) {
    if (!see(j.p)) continue;
    const v = j.st === 'vole',
      c = j.cr > 0;
    const jb = j.hauteurDeSaBranche(j.st === 'arbre', j.id * 1.9, rdt);
    Dessin.repereEn(
      jb,
      Dessin.tourDeFace(jb, j.h),
      j.y - 0.05 * j.br,
      1.65,
      v ? 0.1 : c ? -0.25 + 0.25 * Math.sin(now * 16) : j.st === 'sol' ? 0.3 + 0.45 * Math.max(0, Math.sin(now * 5)) : -0.1,
      0,
      !v && !c && j.st === 'arbre' ? 0.8 * Math.sin(Dessin.parPaliers(now * 0.7 + j.ph) * 2.1) : 0
    );
    if (put(alGeM) < 0) continue;
    ail(alGeM, alGL, alGR, j, v ? 0.15 + 0.75 * Math.sin(now * 17 + j.id) : c ? -0.7 + 0.35 * Math.sin(now * 22) : -1.2, !v, 0.055);
    if (j.port) loc(0, 0.078, 0.088, 1.1, null, alGlM);
  }
  const K = alliances.K;
  if (K && K.st !== 'loin' && see(K.p)) {
    const v = K.st === 'vole',
      c = K.ch > 0;
    const kb = K.hauteurDeSaBranche(K.st === 'arbre', 5.2, rdt);
    Dessin.repereEn(
      kb,
      Dessin.tourDeFace(kb, K.h),
      K.y - 0.05 * K.br,
      1.7,
      v ? 0.05 : c ? -0.15 + 0.3 * Math.max(0, Math.sin(((3.2 - K.ch) * TAU) / 1.1)) : K.st === 'nid' ? 0.35 : -0.15
    );
    if (put(alKoM) >= 0) ail(alKoM, alKL, alKR, K, v ? 0.1 + 0.6 * Math.sin(now * 14) : c ? -0.8 : -1.2, !v, 0.055);
  }
  for (const n of alliances.N) {
    if (!see(n.p)) continue;
    Dessin.repereEn(n.p, Dessin.tourDeFace(n.p, n.h), Planete.rayonDuSol(n.tr.p) + Dessin.cime(n.tr) - 0.035, 1.55);
    put(alNiM);
    if (n.st === 'oeufs')
      for (let i = 0; i < n.n; i++) {
        const a = (i * TAU) / 4 + 0.5;
        loc(Math.cos(a) * 0.017, 0.016, Math.sin(a) * 0.017, n.cou && !i ? 1.3 : 1, n.cou && !i ? alCol[7] : alCol[6], alOeM, a);
      }
    else
      for (let i = 0; i < n.n; i++) {
        const a = (i * TAU) / 4 + 0.5,
          g = n.cou ? 0.9 + 1.5 * Math.min(1, n.t / 60) : 0.7 + 0.45 * Math.min(1, n.t / 60),
          q = n.cou ? 0 : 0.02,
          bq = n.bq > 0 || Math.sin(now * 0.8 + i) > 0.5;
        loc(
          Math.cos(a) * q,
          0.012 + (bq ? 0.006 * Math.abs(Math.sin(now * 14 + i)) : 0),
          Math.sin(a) * q,
          g,
          n.cou ? alCol[8] : alCol[7],
          alPoM,
          0.3 * Math.sin(now + i),
          bq ? -0.15 : 0.25
        );
      }
  }
  const tor = (x, s, y, pit, am, vt, cc) => {
    Dessin.repereEn(x.p, Dessin.tourDeFace(x.p, x.h), y, s, pit, 0.1 * Math.sin(now * vt + x.ph) * am);
    put(alToM, cc);
    for (const k of [1, -1]) {
      const w = Math.sin(now * vt + x.ph + (k > 0 ? 0 : Math.PI * (am > 0.5 ? 1 : 0)));
      loc(
        k * 0.062,
        0.028,
        0.055,
        1.25,
        alCol[9],
        alToF,
        k > 0 ? -0.35 + 0.5 * w : Math.PI + 0.35 + 0.5 * -w,
        0,
        k * 0.25 * (am > 0.5 ? w : Math.sin(now * vt * 0.6 + x.ph))
      );
      loc(k * 0.055, 0.025, -0.075, 0.75, alCol[9], alToF, k > 0 ? 0.6 + 0.3 * w : Math.PI - 0.6 - 0.3 * w);
    }
  };
  for (const t of alliances.T) {
    if (!see(t.p)) continue;
    const h = Planete.altitude(t.p),
      eau = h < 0.001,
      y = eau ? Math.max(R - 0.035 - 0.1 * (1 - (t.st === 'mer' ? t.br : 1)), Planete.rayonDuSol(t.p)) : Planete.rayonDuSol(t.p);
    tor(t, 1.75, y, t.st === 'pond' ? -0.12 : 0, t.st === 'mer' ? 0.4 : 1, t.st === 'pond' ? 5 : eau ? 1.6 : 3, alCol[t.id]);
  }
  for (const x of alliances.H)
    if (see(x.p))
      tor(
        x,
        0.5,
        x.st === 'nage' ? R - 0.008 - 0.004 * x.t : Planete.rayonDuSol(x.p) + (x.st === 'pris' ? 0.07 : 0.002),
        0,
        1,
        13,
        alCol[2]
      );
  for (const c of alliances.C) {
    if (!see(c.tr)) continue;
    if (Planete.altitude(c.tr) > 0) {
      Dessin.repereEn(c.tr, _kc.set(0, 1, 0), Planete.rayonDuSol(c.tr), 1.1);
      put(alTrM);
    }
    if (c.st === 'trou') continue;
    if (!c.d) c.d = Sphere.capAuHasard(c.p);
    _kc.crossVectors(c.p, c.d).normalize();
    if (c.st === 'signe') {
      _kc.copy(c.b.mer).addScaledVector(c.p, -c.p.dot(c.b.mer)).normalize();
    }
    const u = ((c.w % 1) + 1) % 1,
      w = c.st === 'signe' ? Math.pow(Math.max(0, Math.sin(u * TAU)), 0.7) : 0;
    Dessin.repereEn(
      c.p,
      _kc,
      Planete.rayonDuSol(c.p) + (c.moving ? 0.006 * Math.abs(Math.sin(now * 22 + c.id)) : 0.012 * w),
      1.45 * c.s,
      -0.12 * w,
      c.moving ? 0.1 * Math.sin(now * 22 + c.id) : 0
    );
    const cc = alCol[3 + (c.id % 3)];
    put(alCrM, cc);
    const g = c.g;
    loc(g * 0.043, 0.024 + 0.012 * w, 0.016, 1.55, cc, alCrP, 0, 0.5 - 0.5 * w, -g * (0.95 - 1.15 * w));
    loc(-g * 0.036, 0.02, 0.022, 0.7, cc, alCrP, 0, 0.8 + (c.st === 'marche' && !c.moving ? 0.3 * Math.sin(now * 9) : 0), g * 0.5);
  }
  const sur = (r, a, e, m, s, ry, c) => {
    const q = 0.122,
      x = Math.cos(a) * Math.cos(e) * q * 1.1,
      y = 0.072 + Math.sin(e) * q * 0.86,
      z = Math.sin(a) * Math.cos(e) * q * 1.1;
    const i = m.count;
    if (i >= m.instanceMatrix.count) return;
    _kb.set(x, (y - 0.072) * 1.35, z).normalize();
    _kq.setFromUnitVectors(_ic.set(0, 1, 0), _kb).multiply(_iq.setFromAxisAngle(_ic, ry));
    _zW.compose(_ka.set(x, y, z), _kq, _kb.set(s, s, s));
    m.setMatrixAt(i, _zR.multiplyMatrices(_zM, _zW));
    if (c) m.setColorAt(i, c);
    m.count++;
  };
  for (const r of cercleDeVie.R) {
    const xs = alliances.X.filter(x => x.r === r && x.st === 'ronce');
    if (!see(r.p) || r.k < 0.5 || !(r.pu > 0.04 || xs.length)) continue;
    Dessin.repereEn(
      r.p,
      Dessin.tourDeFace(r.p, r.h),
      Planete.rayonDuSol(r.p),
      1.5 * r.sc * r.k,
      0.02 * leVent * Math.sin(now * 1.5 + r.ag)
    );
    const n = Math.round((r.pu || 0) * 22);
    for (let i = 0; i < n; i++)
      sur(r, i * 0.31 + Math.floor(i / 7) * 1.9, 0.55 + 0.16 * (i % 3) + 0.1 * Math.sin(i * 7), alPuM, 1, i * 2.1);
    const f = Math.round((r.ga || 0) * 5);
    for (let i = 0; i < f; i++) {
      const v = r.fur > 0 ? 3 : 1;
      sur(r, i * 1.25 + 0.5 * Math.sin(now * 0.5 * v + i), 0.55 + 0.3 * Math.sin(now * 0.37 * v + i * 2), alFoM, 1.25, now * 0.5 + i);
    }
    for (const x of xs) sur(r, x.a, x.e, alCoM, 1.25, now * 0.3 + x.id);
  }
  for (const x of alliances.X) {
    if (x.st === 'ronce' || !see(x.p)) continue;
    const v = x.st === 'vole';
    _kc.copy(v ? x.to : x.p).addScaledVector(x.p, -x.p.dot(v ? x.to : x.p));
    if (_kc.lengthSq() < 1e-9) _kc.copy(_ic.set(0, 1, 0));
    Dessin.repereEn(x.p, _kc.clone().normalize(), x.y, 1.75, v ? -0.3 : 0);
    put(alCoM);
    if (v)
      for (const k of [0, 1])
        loc(k ? -0.004 : 0.004, 0.018, 0, 1, null, alCoW, k ? Math.PI : 0, 0, (k ? -1 : 1) * 0.7 * Math.sin(now * 45));
  }
  for (const m of alAll)
    if (m.count) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
}
const _iq = new THREE.Quaternion();
/* --- balade, étiquettes, carnet --- */
function alPOI(L) {
  if (!alliances.on || relief.play) return;
  const y = alliances.L;
  if (y) L.push({ k: 'lynx', p: y.p, d: 13.6, w: { bond: 14, rampe: 9, affut1: 10, fuite: 8, mange: 5, rode: 3 }[y.st] || 1 });
  const j = alliances.J.find(j => j.cr > 0) || alliances.J.find(j => j.st === 'sol');
  if (j) L.push({ k: 'geai', p: j.p, d: 13, w: j.cr > 0 ? 7 : 4 });
  const M2 = alliances.M;
  if (M2 && M2.S.some(m => m.st !== 'in'))
    L.push({ k: 'marmotte', p: M2.c, d: 14, w: M2.al > 0 ? 9 : M2.S.some(m => m.st === 'boxe') ? 7 : 4 });
  const b = alliances.B;
  if (b && b.st !== 'in') L.push({ k: 'blaireau', p: b.p, d: 13, w: b.st === 'seuil' ? 7 : 3.5 });
  const n = alliances.N.find(n => n.cou || n.bq > 0) || alliances.N[0];
  if (n) L.push({ k: 'nid', p: n.p, d: 12.8, w: n.cou ? 8 : 4 });
  if (alliances.H.length) L.push({ k: 'tortue', p: alliances.H[0].p, d: 12.6, w: 16 });
  else {
    const t = alliances.T.find(t => t.st !== 'mer');
    if (t) L.push({ k: 'tortue', p: t.p, d: 13, w: 12 });
  }
  for (const p of alliances.P)
    if (alliances.C.filter(c => c.b === p && c.st === 'signe').length > 2) L.push({ k: 'crabe', p: p.p, d: 12.4, w: 4 });
  const r = cercleDeVie.R.find(r => r.fur > 0);
  if (r) L.push({ k: 'coccinelle', p: r.p, d: 11.8, w: 5 });
}
function alLook(L) {
  if (relief.play) return;
  const y = alliances.L;
  if (y)
    L.push({
      k: 'lynx',
      p: y.p,
      t:
        y.vexe > 0
          ? 'Repéré ! Le lynx fait comme si de rien n’était'
          : {
              dort: 'Le lynx dort, une oreille ouverte',
              rode: 'Un lynx passe sans un bruit',
              rampe: 'Le lynx rampe, ventre contre terre',
              bond: 'Le lynx bondit !',
              mange: 'Le lynx mange, seul',
              toilette: 'Le lynx fait sa toilette',
              affut0: 'Le lynx attend, immobile',
              affut1: 'Le lynx regarde le faon. La biche regarde le lynx',
              fuite: 'Le lynx préfère s’en aller'
            }[y.st]
    });
  for (const j of alliances.J)
    L.push({
      k: 'geai',
      p: j.p,
      t:
        j.cr > 0
          ? 'Le geai donne l’alarme : toute la forêt écoute'
          : j.st === 'sol'
            ? j.port
              ? 'Un geai cache un gland pour l’hiver'
              : 'Un geai cherche un gland… où était-ce, déjà ?'
            : 'Un geai surveille la forêt'
    });
  const M2 = alliances.M;
  if (M2) {
    for (const m of M2.S)
      if (m.st !== 'in')
        L.push({
          k: 'marmotte',
          p: m.p,
          t:
            m.cri > 0
              ? M2.air
                ? 'Un sifflement : danger dans le ciel !'
                : 'Plusieurs sifflements : danger au sol !'
              : m.st === 'garde'
                ? 'Une marmotte monte la garde'
                : m.st === 'boxe'
                  ? 'Deux marmottes se poussent des pattes'
                  : m.st === 'fuite'
                    ? 'Vite, au terrier'
                    : m.sc < 0.8
                      ? 'Un marmotton découvre l’alpage'
                      : 'Une marmotte broute'
        });
    for (const t of M2.T)
      L.push({ k: 'marmotte', p: t.p, t: ecosysteme.si === 3 ? 'Sous la neige, toutes les marmottes dorment' : 'Un terrier de marmottes' });
  }
  for (const x of ruisseauxVivants.X) if (x.sif > 0) L.push({ k: 'ibex', p: x.p, t: 'Le bouquetin a compris le sifflet des marmottes' });
  const b = alliances.B;
  if (b) {
    if (b.st !== 'in')
      L.push({
        k: 'blaireau',
        p: b.p,
        t:
          b.st === 'fouille'
            ? 'Un blaireau laboure la terre du bout du nez'
            : b.st === 'seuil'
              ? b.fx
                ? 'Le blaireau salue son locataire, le renard'
                : 'Le blaireau hume la nuit'
              : b.st === 'rentre'
                ? 'Le blaireau rentre avant le jour'
                : 'Un blaireau trottine dans le noir'
      });
    L.push({
      k: 'blaireau',
      p: b.home,
      t: b.st === 'in' ? 'Le blaireau dort là-dessous. Le renard n’est pas loin' : 'Un terrier, deux locataires'
    });
  }
  const K = alliances.K;
  if (K && K.st !== 'loin')
    L.push({
      k: 'coucou',
      p: K.p,
      t:
        K.st === 'nid'
          ? 'Le coucou se penche sur un nid qui n’est pas le sien'
          : K.ch > 0
            ? 'Coucou… coucou…'
            : 'Le coucou observe les nids'
    });
  for (const n of alliances.N)
    L.push({
      k: 'nid',
      p: n.p,
      t:
        n.st === 'oeufs'
          ? n.cou
            ? 'Un des œufs est un peu plus gros que les autres'
            : 'Quatre œufs bleus, un nid de merle'
          : n.cou
            ? 'Le merle nourrit un petit coucou plus grand que lui'
            : 'Quatre becs grands ouverts'
    });
  for (const t of alliances.T)
    L.push({
      k: 'tortue',
      p: t.p,
      t: {
        mer: 'Une tortue marine nage sans se presser',
        monte: 'La tortue remonte la plage où elle est née',
        pond: 'Elle creuse, et confie ses œufs au sable',
        retour: 'La tortue retourne à la mer'
      }[t.st]
    });
  for (const o of alliances.O) L.push({ k: 'tortue', p: o.p, t: 'Des œufs de tortue dorment sous le sable' });
  for (const x of alliances.H)
    L.push({
      k: 'tortue',
      p: x.p,
      t:
        x.st === 'nage'
          ? 'Il a réussi : le voilà en mer'
          : x.st === 'pris'
            ? 'Celui-ci n’atteindra pas la mer'
            : 'Une petite tortue court vers l’horizon'
    });
  for (const c of alliances.C)
    if (c.st !== 'trou')
      L.push({
        k: 'crabe',
        p: c.p,
        t:
          c.st === 'signe'
            ? 'Un crabe salue de sa grande pince'
            : c.st === 'fuite'
              ? 'Le crabe file dans son trou'
              : c.st === 'butin'
                ? 'Le crabe emporte son repas'
                : 'Un crabe marche de côté'
      });
  for (const x of alliances.X)
    L.push({
      k: 'coccinelle',
      p: x.p,
      t:
        x.st === 'hiver'
          ? 'Les coccinelles passent l’hiver serrées les unes contre les autres'
          : x.st === 'vole'
            ? 'Une coccinelle s’envole'
            : x.r && x.r.ga > 0.5
              ? 'Les fourmis chassent la coccinelle'
              : 'Une coccinelle croque les pucerons'
    });
  for (const r of cercleDeVie.R)
    if (r.pu > 0.3 && r.k > 0.5)
      L.push({
        k: 'puceron',
        p: r.p,
        t: r.ga > 0.5 ? 'Des fourmis gardent leur troupeau de pucerons' : 'Des pucerons boivent la sève de la ronce'
      });
  for (const t of arbres) if (t.geai && !t.dead) L.push({ k: 'chene', p: t.p, t: 'Cet arbre est né d’un gland oublié par un geai' });
}
function alCtx(C, vc) {
  if (!alliances.on) return;
  const n = (L, a) => L.some(x => x.p.dot(vc) > Math.cos(a));
  Object.assign(C, {
    geai: n(alliances.J, 0.25),
    lynx: !!alliances.L && n([alliances.L], 0.22),
    marmotte:
      !!alliances.M &&
      n(
        alliances.M.S.filter(m => m.st !== 'in'),
        0.22
      ),
    blaireau: !!alliances.B && alliances.B.st !== 'in' && n([alliances.B], 0.2),
    coucou: !!alliances.K && alliances.K.st !== 'loin' && n([alliances.K], 0.25),
    tortue: n(alliances.T, 0.22) || n(alliances.H, 0.2),
    crabe: n(
      alliances.C.filter(c => c.st !== 'trou'),
      0.18
    ),
    coccinelle: n(alliances.X, 0.18),
    puceron: n(
      cercleDeVie.R.filter(r => r.pu > 0.3),
      0.18
    )
  });
}
