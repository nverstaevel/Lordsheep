/* ---------- Moutons ---------- */
class Mouton extends Animal {}
/* Générations : traits héréditaires. Une naissance bénie transmet les bons traits, presque jamais les mauvais. */
const TRAITS = {
  nageur: { i: '🌊', n: 'Nageur', good: 1, d: 'se fatigue trois fois moins dans l’eau' },
  vif: { i: '💨', n: 'Vif', good: 1, d: 'court 15 % plus vite (fuit mieux les loups)' },
  costaud: { i: '💪', n: 'Costaud', good: 1, d: 'un point de santé de plus' },
  laineux: { i: '🧶', n: 'Laineux', good: 1, d: 'double laine à la tonte' },
  pieux: { i: '🙏', n: 'Pieux', good: 1, d: 'apprend 30 % plus vite de vos signes' },
  sobre: { i: '🌾', n: 'Sobre', good: 1, d: 'a faim 20 % moins vite' },
  gourmand: { i: '🍽️', n: 'Gourmand', good: 0, d: 'a faim 25 % plus vite' },
  frileux: { i: '🥶', n: 'Frileux', good: 0, d: 'a très faim l’hiver' },
  fragile: { i: '🩹', n: 'Fragile', good: 0, d: 'vit 20 % moins longtemps' }
};
const TRAITK = Object.keys(TRAITS),
  TGOOD = TRAITK.filter(k => TRAITS[k].good),
  TBAD = TRAITK.filter(k => !TRAITS[k].good);
const hasT = (s, k) => !!(s.tr && s.tr.includes(k));
const hungerK = s =>
  !s.tr || !s.tr.length
    ? 1
    : (hasT(s, 'sobre') ? 0.8 : 1) * (hasT(s, 'gourmand') ? 1.25 : 1) * (hasT(s, 'frileux') && ecosysteme.si === 3 ? 1.5 : 1);
const trIcons = s => (s.tr && s.tr.length ? s.tr.map(k => TRAITS[k].i).join('') : '');
function setTraits(s, tr) {
  s.tr = tr.slice(0, 3);
  if (hasT(s, 'fragile')) s.life *= 0.8;
  if (hasT(s, 'costaud')) s.hp += 1;
}
function inherit(a, b, blessed) {
  const pool = [...new Set([...(a.tr || []), ...(b.tr || [])])],
    out = [];
  for (const k of pool) {
    const both = hasT(a, k) && hasT(b, k),
      good = TRAITS[k].good;
    const pr = blessed ? (good ? 1 : 0.15) : both ? 0.75 : 0.45;
    if (Math.random() < pr) out.push(k);
  }
  if (Math.random() < (blessed ? 0.22 : 0.08)) {
    const k = pick((blessed ? TGOOD : TRAITK).filter(k => !out.includes(k)));
    if (k) out.push(k);
  }
  out.sort((x, y) => TRAITS[y].good - TRAITS[x].good);
  return out.slice(0, 3);
}
const trChips = s =>
  s.tr && s.tr.length
    ? `<span class="chips">${s.tr.map(k => `<span class="chip trait${TRAITS[k].good ? '' : ' bad'}" title="${esc(TRAITS[k].n + ' : ' + TRAITS[k].d)}">${TRAITS[k].i} ${TRAITS[k].n}</span>`).join('')}</span>`
    : '';
function makeSheep(col, p, Q, age = 0) {
  const s = new Mouton({
    id: ++sid,
    na: NA,
    name: newName(NAMES),
    col,
    p: p.clone(),
    head: Sphere.capAuHasard(p),
    hunger: rnd(0, 0.4),
    hp: 2,
    stam: 100,
    age,
    life: rnd(360, 480),
    cd: rnd(10, 30),
    grow: age > 30 ? 1 : 0.45,
    Q: new Float32Array(8 * NA),
    sk: new Float32Array(NA),
    mem: [],
    act: 0,
    st: 0,
    actT: 0,
    obsT: rnd(0, 1),
    memT: 3,
    glow: 0,
    alive: true,
    eaten: 0,
    carry: 0,
    cargo: null,
    work: 0,
    workT: 0
  });
  if (Q) s.Q.set(Q.length === s.Q.length ? Q : s.Q);
  else for (let i = 0; i < s.Q.length; i++) s.Q[i] = rnd(-0.1, 0.1);
  s.gen = 1;
  s.tr = [];
  if (Math.random() < 0.4) setTraits(s, [pick(Math.random() < 0.7 ? TGOOD : TBAD)]);
  moutons.push(s);
  choose(s);
  return s;
}
function hayPull(s, c, st) {
  let v = 0;
  if (st & 1 && c.res.foin >= 1) v += 0.6;
  if (T - c.fedT < 25 && c.res.foin >= 1 && s.p.dot(c.p) > Math.cos(0.6)) v += 0.9;
  return v;
}
function choose(s) {
  const c = colonies[s.col],
    st = stateOf(s);
  const lure = nearBait(s.p) ? 1 : 0,
    a = softPick(
      s,
      st,
      a => avail(c, a) && !c.taboos.has(st * NA + a),
      a =>
        inst(st, a) +
        c.need[a] +
        (a === 0 ? lure * 0.8 : 0) +
        (a === 3 ? hayPull(s, c, st) : 0) +
        (a === 10 && cochons.length && pigMarket(c) ? 0.8 : 0)
    );
  Object.assign(s, {
    act: a,
    st,
    actT: DUR[a] * rnd(0.8, 1.3),
    done: false,
    tg: null,
    patch: null,
    src: null,
    blocked: 0,
    eaten: 0,
    memT: 3,
    work: 0,
    trade: null,
    swimT: 0,
    swum: false
  });
  if (a !== 7 && a !== 8 && a !== 12) {
    s.carry = 0;
    s.cargo = null;
  }
  s.mg = null;
  remember(s, st, a, 1, { self: 1 });
}
function observe(e, list) {
  const cand = [];
  for (const o of list) if (o !== e && !o.gone && o.alive !== false && e.p.dot(o.p) > COS_PER) cand.push(o);
  if (prophete && prophete !== e && prophete.alive && !e.wolf && e.p.dot(prophete.p) > Math.cos(0.45))
    remember(e, prophete.st, prophete.act, 1.35, { who: prophete.name, pro: 1, ref: prophete });
  for (let k = 0; k < 2 && cand.length; k++) {
    const o = cand.splice(Math.floor(Math.random() * cand.length), 1)[0];
    if (o !== prophete) remember(e, o.st, o.act, 0.45, { who: o.name, ref: o });
  }
}
function kill(s, cause) {
  if (!s.alive) return;
  s.alive = false;
  deaths[cause] = (deaths[cause] || 0) + 1;
  if (s === prophete) {
    prophete = null;
    ecrireAuJournal(`Le prophète ${s.name} n'est plus…`, colonies[s.col]);
  }
  for (const o of moutons)
    if (o.alive && o.p.dot(s.p) > COS_PER) {
      remember(o, s.st, s.act, 0.9, { who: s.name, ev: cause });
      signal(o, cause === 'vieillesse' ? -0.25 : -1);
    }
  ecrireAuJournal(`${s.name} meurt : ${CAUSE[cause]}`, colonies[s.col]);
  if (cause === 'noyade') onomatopee('GLOUB…', s.p, '#9adfff');
  if (choisi === s) {
    choisi = null;
    follow = false;
  }
}
function birth(a, b, c, blessed) {
  const Q = new Float32Array(8 * NA);
  for (let i = 0; i < Q.length; i++) Q[i] = (a.Q[i] + b.Q[i]) / 2 + rnd(-0.08, 0.08);
  for (const i of c.rites.keys()) Q[i] = Math.max(Q[i], 0.6);
  const l = makeSheep(a.col, Sphere.decaler(a.p, 0.01, rnd(0, TAU), new V3()), Q);
  l.grow = 0.4;
  l.hunger = 0.2;
  l.cd = 40;
  l.tr = [];
  l.hp = 2;
  l.life = rnd(360, 480);
  setTraits(l, inherit(a, b, blessed));
  l.gen = Math.max(a.gen || 1, b.gen || 1) + 1;
  l.par = [a.name, b.name];
  if (blessed) l.blessed = 1;
  c.genMax = Math.max(c.genMax || 1, l.gen);
  compteurs.genMax = Math.max(compteurs.genMax || 1, l.gen);
  if (blessed) compteurs.blessBirth = (compteurs.blessBirth || 0) + 1;
  if (l.tr.length) setTimeout(() => onomatopeeLegere(trIcons(l), l.p, '#ffffff', 3), 500);
  a.cd = b.cd = 45;
  for (const o of moutons)
    if (o.alive && o !== l && o.col === a.col && o.p.dot(c.p) > Math.cos(HOMER * 1.6)) {
      remember(o, stateOf(o), 3, 0.8, { who: l.name, ev: 'naissance' });
      signal(o, 0.5);
    }
  c.births++;
  ecrireAuJournal(`Naissance de ${l.name}${l.tr.length ? ' (' + l.tr.map(k => TRAITS[k].n.toLowerCase()).join(', ') + ')' : ''}`, c);
  onomatopee('BÊÊÊ !', l.p, '#ffb8cf', 0.9);
}
function scare(w, from, r) {
  w.flee = 4;
  w.head.copy(w.p).sub(from);
  w.head.addScaledVector(w.p, -w.p.dot(w.head));
  if (w.head.lengthSq() < 1e-9) w.head.copy(Sphere.capAuHasard(w.p));
  w.head.normalize();
  signal(w, r);
  for (const o of loups)
    if (o !== w && !o.gone && o.p.dot(w.p) > Math.cos(0.4)) {
      remember(o, w.st, w.act, 0.6, { who: w.name, ev: 'repoussé' });
      signal(o, r * 0.6);
    }
}
function resolveCharge(s, w) {
  const c = colonies[s.col];
  if (w.fake) {
    const ch = moutons.filter(o => o.alive && o.act === 6 && o.p.dot(w.p) > Math.cos(0.12));
    if (ch.length >= 2) {
      compteurs.decoyPops++;
      popDecoy(w);
      onomatopee('PAF !', w.p, '#ffb13b', 1.2);
      for (const o of ch) {
        signal(o, 0.5);
        o.done = true;
      }
      ecrireAuJournal(`${ch.length} moutons de ${c.name} crèvent le leurre`, c);
    } else s.done = true;
    return;
  }
  const d = tanieres[w.den];
  const ch = moutons.filter(o => o.alive && o.act === 6 && o.p.dot(w.p) > Math.cos(0.12));
  const pack = loups.filter(o => !o.gone && o.p.dot(w.p) > Math.cos(0.1)).length;
  const need = Math.max(2, 3 + (denTech(d, 0) ? pack - 1 : 0) - (c.tech.has('cornes') ? 1 : 0));
  if (ch.length >= need) {
    w.hp -= c.tech.has('regne') ? 99 : c.tech.has('phalange') ? 2 : 1;
    scare(w, s.p, -0.8);
    wayXP(c, 'agr', 0.4);
    onomatopee('PAF !', w.p, '#ffb13b', 1.2);
    for (const o of ch) {
      signal(o, 0.9);
      o.done = true;
    }
    c.repel++;
    if (w.hp <= 0) {
      onomatopee('KAÏÏÏ !', w.p, '#ffffff', 1.3);
      killWolf(w, 'troupeau');
    } else ecrireAuJournal(`${ch.length} moutons de ${c.name} repoussent ${w.name}`, c);
  } else {
    onomatopee('AÏE !', s.p, '#ff8a6a');
    s.hp -= 1;
    signal(s, -0.7);
    s.done = true;
    if (s.hp <= 0) {
      if (w.disg > 0) disgKill(w, s);
      kill(s, 'loup');
      wolfFed(w);
    }
  }
}

function updSheep(s, dt) {
  const c = colonies[s.col];
  if (s.exile > 0) {
    s.exile -= dt;
    s.job = 4;
    if (s.exile <= 0 || Animal.marcherVers(s, s.exTg, 0.05, dt, Planete.estTerre)) {
      s.alive = false;
      fxPuff(s.p, '#c3c8d2');
    }
    return;
  }
  s.age += dt;
  s.hunger += (dt / 55) * TUNE.hunger * (mode === 'cozy' ? 0.6 : 1) * (1 + 0.15 * ecosysteme.snow) * hungerK(s);
  s.cd -= dt;
  s.glow *= Math.max(0, 1 - dt * 1.5);
  s.moving = 0;
  s.job = 0;
  if (s.grow < 1) s.grow = Math.min(1, s.grow + dt / 40);
  const wet = (Planete.altitude(s.p) < 0 && !Planete.estGelee(s.p)) || inFlood(s.p);
  s.wet = wet;
  if (wet && s.act === 2 && !s.swum && (s.swimT += dt) > 4) {
    s.swum = true;
    c.swims++;
    wayXP(c, 'pac', 0.3);
  }
  if (baits.length && T - (s.baitT || -99) > 6) {
    const b = nearBait(s.p, 0.06);
    if (b) {
      s.baitT = T;
      b.bites--;
      s.hunger = Math.max(0, s.hunger - 0.35);
      signal(s, 0.8, true);
      onomatopee('MIAM !', b.p, '#ffd23f', 0.9);
    }
  }
  if (wet && s.act !== 10) {
    s.stam -=
      dt *
      (c.tech.has('nage') || (zones.length && zoneAt('calm', s.p)) ? 0 : Planete.altitude(s.p) < 0 ? 9 : 2.6) *
      (hasT(s, 'nageur') ? 0.35 : 1);
    if (s.stam <= 0) return kill(s, 'noyade');
  } else s.stam = Math.min(100, s.stam + dt * 30);
  if (s.hunger > 1.3) {
    s.hp -= dt * 0.08;
    if (s.hp <= 0) return kill(s, 'famine');
  } else if (s.hunger < 0.8) s.hp = Math.min((c.bld.arene ? 3 : 2) + (hasT(s, 'costaud') ? 1 : 0), s.hp + dt * 0.05);
  if (s.age > s.life) return kill(s, 'vieillesse');
  if (s.love && loveMove(s, dt)) return;
  if (s.ritual > 0) {
    s.ritual -= dt;
    if (stateOf(s) & 2) s.ritual = 0;
    const tp = c.totem || c.p,
      q = Sphere.decaler(tp, 0.03 + (s.id % 3) * 0.008, T * 1.3 + s.id, new V3());
    Animal.marcherVers(s, q, 0.05, dt, Planete.estTerre);
    s.job = 14;
    if (s.ritual <= 0) {
      signal(s, 0.25);
      s.done = true;
    }
    return;
  }
  s.actT -= dt;
  s.obsT -= dt;
  s.memT -= dt;
  if (s.obsT <= 0) {
    s.obsT = rnd(0.8, 1.2);
    observe(s, moutons);
    const st = stateOf(s);
    if (st & 2 && !(s.st & 2) && ![3, 4, 6, 11].includes(s.act)) s.done = true;
    if (s.hunger > 0.9 && s.act >= 7 && s.act !== 10) s.done = true;
  }
  if (s.memT <= 0) {
    s.memT = 3;
    s.st = stateOf(s);
    remember(s, s.st, s.act, 1, { self: 1 });
  }
  if (s.actT <= 0 || s.done) choose(s);
  const sp = 0.045 * (0.6 + 0.4 * s.grow) * (hasT(s, 'vif') ? 1.15 : 1),
    any = () => true;
  if (wet && s.act !== 2 && s.act !== 10) {
    if (!s.land) s.land = Sphere.autourDe(s.p, 0.35, Planete.estTerre, 40) || Sphere.autourDe(s.p, 0.9, Planete.estTerre, 80);
    if (s.land && Animal.marcherVers(s, s.land, sp * 0.8, dt, any)) s.land = null;
    return;
  }
  s.land = null;
  switch (s.act) {
    case 0:
      if (!s.tg) {
        const b = nearBait(s.p);
        s.tg = b ? Sphere.decaler(b.p, rnd(0, 0.02), rnd(0, TAU), new V3()) : Sphere.autourDe(s.p, 0.25, Planete.estTerre, 15);
      }
      if (!s.tg || Animal.marcherVers(s, s.tg, sp, dt, Planete.estTerre)) s.done = true;
      break;
    case 1: {
      if (!s.patch || s.patch.amount < 0.05 || s.patch.dead) {
        const b = nearBait(s.p);
        s.patch =
          (b && Sphere.plusProche(herbes, b.p, 0.12, g => g.amount > 0.15 && !g.dead)) ||
          Sphere.plusProche(herbes, s.p, 0.45, g => (g.wheat || g.bloom > 0) && g.amount > 0.15 && !g.dead) ||
          Sphere.plusProche(herbes, s.p, 0.9, g => g.amount > 0.15 && !g.dead);
        if (!s.patch) {
          s.done = true;
          break;
        }
      }
      if (s.p.dot(s.patch.p) > COS_EAT) {
        const a = Math.min(s.patch.amount, 0.28 * dt);
        s.patch.amount -= a;
        s.hunger = Math.max(0, s.hunger - a * (c.tech.has('transhumance') ? 2.7 : 1.8) * (s.patch.bloom > 0 || s.patch.wheat ? 1.5 : 1));
        s.eaten += a;
        s.actT = Math.max(s.actT, 1);
        s.job = 1;
        s.jobP = s.patch.p;
        if ((s.bite = (s.bite || 0) + dt) > 0.65) {
          s.bite = 0;
          s.patch.bite = 1;
          workHit(s, 'herbe');
        }
        if (s.hunger < 0.04 || s.patch.amount < 0.05) {
          if (s.eaten > 0.05) {
            signal(s, Math.min(0.5, 0.2 + s.eaten));
            wayXP(c, 'pac', 0.03);
            if (s.patch.wheat && !c.tech.has('agri')) {
              c.wheatEat = (c.wheatEat || 0) + 1;
              onomatopeeLegere('MIAM, DU BLÉ !', s.p, '#f0d26a', 4);
            }
          }
          s.eaten = 0;
          s.done = true;
        }
      } else Animal.marcherVers(s, s.patch.p, sp, dt, Planete.estTerre);
      break;
    }
    case 2:
      if (wet) s.job = 2;
      if (!s.tg || Animal.marcherVers(s, s.tg, sp * 0.8, dt, any)) {
        const b = nearBait(s.p, 0.6);
        s.tg =
          (b ? Sphere.decaler(b.p, rnd(0, 0.015), rnd(0, TAU), new V3()) : null) ||
          Sphere.autourDe(s.p, 0.3, q => Planete.altitude(q) < -0.015, 30) ||
          Sphere.autourDe(s.p, 0.6, q => Planete.altitude(q) < 0, 40);
        if (!s.tg) s.done = true;
      }
      break;
    case 3:
      if (s.slotOk && !Horloge.faitNuit(s.p)) s.slotOk = 0;
      if (s.p.dot(c.p) > COS_HOME) {
        if ((s.hunger > 0.25 || (s.mgEat && s.hunger > 0.04)) && c.res.foin >= 0.05 && c.manger && !s.cargo) {
          /* une fois à la mangeoire, on finit son repas (sinon va-et-vient autour du seuil de faim, coincé dans l'enclos) */
          if (!s.mg) s.mg = Sphere.decaler(c.manger, rnd(0.004, 0.016), rnd(0, TAU), new V3());
          if (s.p.dot(s.mg) > Math.cos(0.016)) {
            s.job = 1;
            s.jobP = c.manger;
            s.mgEat = 1;
            const a = Math.min(c.res.foin, 0.3 * dt);
            c.res.foin -= a;
            s.hunger = Math.max(0, s.hunger - a);
            s.eaten += a;
            s.actT = Math.max(s.actT, 1);
            if ((s.bite = (s.bite || 0) + dt) > 0.7) {
              s.bite = 0;
              workHit(s, 'paille');
            }
            if (s.hunger < 0.04 || c.res.foin < 0.05) {
              if (s.eaten > 0.05) signal(s, Math.min(0.55, 0.2 + s.eaten * 0.6));
              s.eaten = 0;
              s.mg = null;
              s.mgEat = 0;
              s.hunger = Math.min(s.hunger, 0.24);
            }
          } else Animal.marcherVers(s, s.mg, sp * 0.7, dt, Planete.estTerre);
        } else if (
          s.hunger > 0.4 &&
          c.res.foin < 0.05 &&
          !s.cargo &&
          ((s.mg2 && s.mg2.amount > 0.05 && !s.mg2.dead) ||
            (s.mg2 = Sphere.plusProche(herbes, c.p, protR(c) + 0.1, g => g.amount > 0.15 && !g.dead)))
        ) {
          const g = s.mg2;
          if (s.p.dot(g.p) > COS_EAT) {
            s.job = 1;
            s.jobP = g.p;
            const a = Math.min(g.amount, 0.22 * dt);
            g.amount -= a;
            s.hunger = Math.max(0, s.hunger - a * 1.6);
            s.actT = Math.max(s.actT, 1);
            if ((s.bite = (s.bite || 0) + dt) > 0.7) {
              s.bite = 0;
              g.bite = 1;
              workHit(s, 'herbe');
            }
            if (s.hunger < 0.1) s.mg2 = null;
          } else Animal.marcherVers(s, g.p, sp * 0.7, dt, Planete.estTerre);
        } else if (Horloge.faitNuit(s.p) && !s.cargo) {
          s.job = 3;
          s.actT = Math.max(s.actT, 0.5);
          barnSettle(s, c, dt, sp);
        } else dayLoiter(s, c, dt, sp);
      } else Animal.marcherVers(s, c.p, sp, dt, Planete.estTerre);
      break;
    case 4: {
      const w = nearestWolf(s.p, 0.6, c) || (fires.length && fireNear(s.p, 0.14)) || floodNear(s.p);
      if (!w) {
        s.done = true;
        break;
      }
      s.job = 4;
      _a.copy(s.p).sub(w.p);
      _a.addScaledVector(s.p, -s.p.dot(_a));
      if (_a.lengthSq() < 1e-9) _a.copy(s.head);
      _a.normalize();
      s.tg = (s.tg || new V3()).copy(s.p).multiplyScalar(Math.cos(0.2)).addScaledVector(_a, Math.sin(0.2));
      s._tg = null;
      Animal.marcherVers(s, s.tg, sp * 1.6, dt, Planete.estTerre);
      break;
    }
    case 5: {
      /* suivre un meneur qui fait autre chose : jamais un autre suiveur (sinon tout le troupeau s'attend et se fige, souvent dans la bergerie) */
      let o = s.lead && s.lead.alive && s.lead.act !== 5 && s.p.dot(s.lead.p) > Math.cos(0.5) ? s.lead : null;
      if (!o) {
        let bd = Math.cos(0.45);
        for (const x of moutons)
          if (x !== s && x.alive && x.act !== 5 && !x.in) {
            const d = s.p.dot(x.p) + (x.col === s.col ? 0.002 : 0);
            if (d > bd) {
              bd = d;
              o = x;
            }
          }
      }
      s.lead = o;
      if (!o) {
        s.done = true;
        break;
      }
      if (s.p.dot(o.p) < Math.cos(0.035)) {
        s.idleF = 0;
        Animal.marcherVers(s, o.p, sp * 1.1, dt, Planete.estTerre);
      } else if ((s.idleF = (s.idleF || 0) + dt) > 4) {
        s.idleF = 0;
        s.done = true;
      }
      break;
    }
    case 6: {
      const w = nearestWolf(s.p, 0.6);
      if (!w) {
        const b = c.tech.has('cornes') && Sphere.plusProche(lapins, s.p, 0.35, b => b.alive);
        if (!b) {
          s.done = true;
          break;
        }
        s.job = 6;
        if (s.p.dot(b.p) > Math.cos(0.025)) {
          b.alive = false;
          onomatopee('POC !', b.p, '#ffb13b', 0.9);
          lancerGerbe(0, b.p, ['#d8cfc0', '#ffffff'], 6, 0.9, 1.2, 0.7, 0.05, 3);
          signal(s, 0.35);
          wayXP(c, 'agr', 0.3);
          s.done = true;
        } else Animal.marcherVers(s, b.p, sp * 1.4, dt, Planete.estTerre);
        break;
      }
      s.job = 6;
      if (s.p.dot(w.p) > COS_HIT) resolveCharge(s, w);
      else Animal.marcherVers(s, w.p, sp * 1.4, dt, Planete.estTerre);
      break;
    }
    case 7:
    case 8: {
      const key = s.act === 7 ? 'bois' : 'pierre',
        list = s.act === 7 ? arbres : rochers;
      s.actT = Math.max(s.actT, 2);
      if (s.carry) {
        if (s.p.dot(c.p) > COS_HOME) {
          const joy = clamp(1 - c.res[key] / 60, 0.05, 1) * 0.4 + (c.need[s.act] > 0.3 ? 0.2 : 0);
          c.res[key] += s.carry;
          c.dep[key] += s.carry;
          s.carry = 0;
          s.cargo = null;
          c.prac[s.act]++;
          wayXP(c, 'coo', 0.15);
          skillUp(s, s.act);
          signal(s, joy);
          s.done = true;
        } else Animal.marcherVers(s, c.p, sp, dt, Planete.estTerre);
        break;
      }
      if (!s.src || s.src.amt < 1) {
        const b = nearBait(s.p);
        s.src =
          (b && Sphere.plusProche(list, b.p, 0.12, x => x.amt >= 1)) ||
          Sphere.plusProche(list, s.p, 1.2, x => x.amt >= 1 && x.p.dot(c.p) > Math.cos(0.9));
        if (!s.src) {
          s.done = true;
          break;
        }
      }
      if (s.p.dot(s.src.p) > COS_EAT) {
        const w0 = s.work;
        s.job = s.act;
        s.jobP = s.src.p;
        s.work += dt * (1 + s.sk[s.act] * 0.4) * (c.rites.has(s.st * NA + s.act) ? 1.3 : 1);
        if (Math.floor(s.work * 1.5) !== Math.floor(w0 * 1.5)) workHit(s, key);
        if (s.work >= 4) {
          s.work = 0;
          s.src.amt -= 1;
          s.carry = (c.tech.has('metiers') && s.sk[s.act] >= 2 ? 3 : 2) + (c.tech.has('entraide') ? 1 : 0);
          s.cargo = key;
          if (s.src.amt < 1) {
            if (key === 'bois') {
              s.src.fall = 1;
              s.src.vig -= 1;
              onomatopee('CRAC… BOUM !', s.src.p, '#e2b07a', 0.8);
              if (s.src.vig <= 0) {
                compteurs.treesDead = (compteurs.treesDead || 0) + 1;
                onomatopeeLegere('SOUCHE MORTE…', s.src.p, '#a08850', 6);
              }
            } else {
              lancerGerbe(0, s.src.p, ['#bdb6aa', '#8f887e'], 8, 1.3, 1.4, 1, 0.07, 3);
              onomatopee('CRAC !', s.src.p, '#d8d2c8', 0.8);
            }
          }
        }
      } else Animal.marcherVers(s, s.src.p, sp, dt, Planete.estTerre);
      break;
    }
    case 9: {
      const site = c.site;
      if (!site) {
        s.done = true;
        break;
      }
      if (s.p.dot(site.p) > Math.cos(0.04)) {
        s.job = 9;
        s.jobP = site.p;
        const b0 = s.bw || 0;
        s.bw = b0 + dt * 1.4;
        if (Math.floor(s.bw) !== Math.floor(b0)) workHit(s, 'build');
        site.prog += dt * (1 + s.sk[9] * 0.3) * (c.tech.has('entraide') ? 1.5 : 1) * (c.rites.has(s.st * NA + 9) ? 1.3 : 1);
        s.actT = Math.max(s.actT, 2);
        s.workT += dt;
        if (s.workT > 5) {
          s.workT = 0;
          skillUp(s, 9);
          c.prac[9]++;
          wayXP(c, 'coo', 0.1);
          signal(s, 0.2);
        }
        if (site.prog >= BLD[site.t].work) finishSite(c);
      } else Animal.marcherVers(s, site.p, sp, dt, Planete.estTerre);
      break;
    }
    case 10: {
      if (!s.trade && cochons.length) {
        const pm = pigMarket(c),
          r = pm && pigWantFrom(c, pm);
        if (r) {
          c.res[r] -= 3;
          s.trade = { pig: pm, res: r };
          s.carry = 3;
          s.cargo = r;
        }
      }
      if (s.trade && s.trade.pig) {
        const pg = s.trade.pig;
        s.job = 10;
        s.actT = Math.max(s.actT, 2);
        if (!pg.alive || pg.market !== c) {
          c.res[s.trade.res] += 3;
          s.carry = 0;
          s.cargo = null;
          s.trade = null;
          s.done = true;
          break;
        }
        if (s.p.dot(pg.p) > Math.cos(0.025)) {
          pigTrade(c, pg, s.trade.res, true);
          s.carry = 0;
          s.cargo = null;
          s.trade = null;
          signal(s, 0.8);
          skillUp(s, 10);
          c.prac[10]++;
          wayXP(c, 'coo', 0.4);
          s.done = true;
        } else Animal.marcherVers(s, pg.p, sp * 1.1, dt, any);
        break;
      }
      if (!s.trade) {
        const pt = partner(c),
          r = surplus(c);
        if (!pt || !r) {
          s.done = true;
          break;
        }
        c.res[r] -= 4;
        s.trade = { to: colonies.indexOf(pt), res: r, back: false, got: null };
        s.carry = 4;
        s.cargo = r;
      }
      const tr = s.trade,
        dest = tr.back ? c : colonies[tr.to];
      s.actT = Math.max(s.actT, 2);
      s.job = 10;
      if (s.p.dot(dest.p) > COS_HOME) {
        if (!tr.back) {
          const o = colonies[tr.to];
          o.res[tr.res] += 4;
          const g = surplus(o, tr.res);
          if (g) {
            o.res[g] -= 4;
            tr.got = g;
            s.cargo = g;
            s.carry = 4;
            o.trades++;
          } else {
            s.carry = 0;
            s.cargo = null;
          }
          tr.back = true;
          signal(s, 0.4);
        } else {
          if (tr.got) {
            c.res[tr.got] += c.tech.has('cite') ? 8 : 4;
            c.trades++;
            ecrireAuJournal(`Échange : ${c.name} donne du ${tr.res}, reçoit ${tr.got === 'laine' ? 'de la' : 'du'} ${tr.got}`, c);
            signal(s, 0.8);
            onomatopee('TOPE LÀ !', s.p, '#ffd23f');
          } else ecrireAuJournal(`${s.name} offre du ${tr.res} à ${colonies[tr.to].name}, sans retour`, c);
          s.carry = 0;
          s.cargo = null;
          s.trade = null;
          skillUp(s, 10);
          c.prac[10]++;
          wayXP(c, 'coo', 0.3);
          s.done = true;
        }
      } else Animal.marcherVers(s, dest.p, sp * 1.1, dt, any);
      break;
    }
    case 12: {
      const f = c.field;
      if (!f) {
        s.done = true;
        break;
      }
      s.actT = Math.max(s.actT, 2);
      if (s.carry && s.cargo !== 'foin') {
        s.carry = 0;
        s.cargo = null;
      }
      if (s.carry) {
        if (s.p.dot(c.p) > COS_HOME) {
          const joy = clamp(1 - c.res.foin / 40, 0.1, 1) * 0.4 + (c.need[12] > 0.3 ? 0.2 : 0);
          c.res.foin += s.carry;
          c.dep.foin += s.carry;
          s.carry = 0;
          s.cargo = null;
          c.prac[12]++;
          wayXP(c, 'coo', 0.15);
          skillUp(s, 12);
          signal(s, joy);
          s.done = true;
        } else Animal.marcherVers(s, c.manger || c.p, sp, dt, Planete.estTerre);
        break;
      }
      if (f.sown && f.g < 1 && (f.tend || 0) > 1.6) {
        s.done = true;
        break;
      }
      if (!s.tg || s.tg.dot(f.p) < Math.cos(0.05)) s.tg = Sphere.decaler(f.p, rnd(0, 0.03), rnd(0, TAU), new V3());
      if (s.p.dot(s.tg) > COS_EAT) {
        const w0 = s.work;
        s.jobP = s.tg;
        s.work += dt * (1 + s.sk[12] * 0.4) * (c.rites.has(s.st * NA + 12) ? 1.3 : 1);
        const hit = Math.floor(s.work * 1.5) !== Math.floor(w0 * 1.5);
        if (f.g >= 1 && f.stock > 0) {
          s.job = 12;
          if (hit) workHit(s, 'foin');
          if (s.work >= 3) {
            s.work = 0;
            const n = Math.min(f.stock, (c.tech.has('metiers') && s.sk[12] >= 2 ? 5 : 4) + (c.tech.has('entraide') ? 1 : 0));
            f.stock -= n;
            s.carry = n;
            s.cargo = 'foin';
            s.tg = null;
            compteurs.fieldFoin = (compteurs.fieldFoin || 0) + n;
            if (f.stock <= 0) {
              f.sown = false;
              f.g = 0;
              f.stock = 0;
            }
          }
        } else if (!f.sown) {
          s.job = 13;
          if (hit) workHit(s, 'seme');
          if (s.work >= 3) {
            s.work = 0;
            f.sown = true;
            f.g = 0.03;
            f.tend = 0;
            signal(s, 0.3);
            onomatopee('SEMÉ !', f.p, '#c9a46b', 0.7);
            s.done = true;
          }
        } else {
          s.job = 13;
          f.tend = (f.tend || 0) + dt * 0.3;
          if (hit) workHit(s, 'seme');
          if (s.work >= 4) {
            s.work = 0;
            signal(s, 0.15);
            s.tg = null;
          }
        }
      } else Animal.marcherVers(s, s.tg, sp, dt, Planete.estTerre);
      break;
    }
    case 11: {
      s.job = 11;
      const r = protR(c) + 0.025;
      if (!s.tg || Animal.marcherVers(s, s.tg, sp * 0.8, dt, Planete.estTerre)) {
        s.gb = (s.gb ?? rnd(0, TAU)) + 0.45;
        const q = Sphere.decaler(c.p, r, s.gb, new V3());
        s.tg = Planete.estTerre(q) ? q : null;
      }
      s.workT += dt;
      if (s.workT > 8) {
        s.workT = 0;
        skillUp(s, 11);
        c.prac[11]++;
        wayXP(c, 'agr', 0.1);
      }
      break;
    }
  }
}
