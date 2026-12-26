/* ---------- Loups ---------- */
class LoupDuVillage extends Animal {}
function makeWolf(d, p, Q) {
  const w = new LoupDuVillage({
    id: ++sid,
    na: WNA,
    wolf: true,
    name: newName(WNAMES),
    den: tanieres.indexOf(d),
    p: p.clone(),
    head: Sphere.capAuHasard(p),
    hunger: 0.6,
    hp: 3,
    cd: 0,
    flee: 0,
    Q: new Float32Array(8 * WNA),
    mem: [],
    act: 0,
    st: 0,
    actT: 0,
    obsT: 1,
    memT: 3,
    glow: 0,
    gone: false
  });
  if (Q && Q.length === w.Q.length) w.Q.set(Q);
  else for (let i = 0; i < w.Q.length; i++) w.Q[i] = d.q[i] + rnd(-0.08, 0.08);
  loups.push(w);
  chooseWolf(w);
  return w;
}
function findPrey(w, maxA) {
  let best = null,
    bd = Math.cos(maxA);
  const cd2 = Math.cos(maxA * 0.5);
  for (const s of moutons)
    if (s.alive && !s.wet && !(w.unreach === s.p && T - w.unreachT < 10)) {
      const d = w.p.dot(s.p);
      if (d > bd && (d > cd2 || !colonies[s.col] || !colonies[s.col].tech.has('discretion')) && wolfCanEnter(w, s.p)) {
        bd = d;
        best = s;
      }
    }
  return best;
}
const smell = w => (w.hunger > 0.5 ? 1 : 0.7) * TUNE.smell;
function wstate(w) {
  return (w.hunger > 0.5 ? 1 : 0) | (findPrey(w, (w.hunger > 0.5 ? 0.8 : 0.6) * TUNE.smell) ? 2 : 0) | (Horloge.faitNuit(w.p) ? 4 : 0);
}
function chooseWolf(w) {
  const st = wstate(w),
    d = tanieres[w.den];
  const a = softPick(
    w,
    st,
    a => d.stage >= WACT_ST[a],
    a => winst(st, a)
  );
  Object.assign(w, { act: a, st, actT: WDUR[a] * rnd(0.8, 1.3), done: false, tg: null, spot: null, hidden: false, rest: 0, memT: 3 });
  remember(w, st, a, 1, { self: 1 });
}
function wolfFed(w) {
  const d = tanieres[w.den];
  w.hunger = 0;
  d.food += 1;
  d.kills += 1;
  signal(w, 1);
  for (const o of loups)
    if (o !== w && !o.gone && o.p.dot(w.p) > Math.cos(0.4)) {
      remember(o, w.st, w.act, 0.6, { who: w.name, ev: 'festin' });
      signal(o, 0.5);
    }
}
function killWolf(w, cause) {
  if (w.gone) return;
  w.gone = true;
  const d = tanieres[w.den];
  for (const c of colonies) if (c.p.dot(w.p) > Math.cos(0.55)) c.wk++;
  for (let i = 0; i < d.q.length; i++) d.q[i] = d.q[i] * 0.5 + w.Q[i] * 0.5;
  for (const o of loups)
    if (o !== w && !o.gone && o.p.dot(w.p) > Math.cos(0.4)) {
      remember(o, w.st, w.act, 0.9, { who: w.name, ev: cause });
      signal(o, -1);
    }
  for (const s of moutons) if (s.alive && s.p.dot(w.p) > COS_PER) signal(s, 0.4);
  ecrireAuJournal(`${w.name} meurt : ${CAUSE[cause]}`, { ui: '#8a8f98' });
  if (choisi === w) {
    choisi = null;
    follow = false;
  }
}
function bite(w, prey) {
  w.cd = 1.8;
  w.biteT = 0.4;
  onomatopee('CROC !', prey.p, '#ff5a3c');
  prey.hp -= 1;
  signal(prey, -0.8);
  colonies[prey.col].alertT = 8;
  if (prey.hp <= 0) {
    kill(prey, 'loup');
    wolfFed(w);
    w.eatT = 3;
  }
}
function rabbitNear(w, r) {
  let best = null,
    bd = Math.cos(r);
  for (const b of lapins)
    if (b.alive && !(w.unreach === b.p && T - w.unreachT < 8)) {
      const d = w.p.dot(b.p);
      if (d > bd) {
        bd = d;
        best = b;
      }
    }
  return best;
}
function chaseRabbit(w, b, sp, dt, ok) {
  if (w.p.dot(b.p) > Math.cos(0.022)) {
    b.alive = false;
    w.hunger = Math.max(0, w.hunger - 0.8);
    w.eatT = 2.2;
    w.biteT = 0.4;
    onomatopee('CROC !', b.p, '#ff8a6a', 0.8);
    signal(w, 0.5);
    compteurs.rabbitsEaten = (compteurs.rabbitsEaten || 0) + 1;
  } else Animal.marcherVers(w, b.p, sp * 1.05, dt, ok);
}
function hunt(w, prey, sp, dt, ok) {
  if (w.p.dot(prey.p) > Math.cos(0.025)) {
    if (w.cd <= 0) bite(w, prey);
  } else Animal.marcherVers(w, prey.p, sp, dt, ok);
}
function ambushSpot(w) {
  let best = null,
    bs = -9;
  for (const x of [...arbres, ...rochers]) {
    if (w.p.dot(x.p) < Math.cos(1.2) || !Planete.estTerre(x.p)) continue;
    let near = -9;
    for (const c of colonies) {
      const d = x.p.dot(c.p);
      if (d > Math.cos(protR(c) + 0.02)) {
        near = -9;
        break;
      }
      if (d > Math.cos(0.9)) near = Math.max(near, d);
    }
    if (near > bs) {
      bs = near;
      best = x;
    }
  }
  return best ? Sphere.decaler(best.p, 0.03, rnd(0, TAU), new V3()) : null;
}
function updWolf(w, dt) {
  const d = tanieres[w.den];
  w.hunger += (dt / 70) * (1 + Math.max(0, loups.length - moutons.length / 4) * 0.12);
  w.cd -= dt;
  w.moving = 0;
  w.glow *= Math.max(0, 1 - dt * 1.5);
  w.job = 0;
  if (w.hunger > 2.6) return killWolf(w, 'famine');
  if (w.disg > 0 && (w.disg -= dt) <= 0) onomatopeeLegere('…ET LE CHÂLE TOMBE', w.p, '#c9a0dc', 2);
  if (inFlood(w.p) || (zones.length && Planete.altitude(w.p) < 0 && zoneAt('crack', w.p))) {
    w.hp -= dt * 0.6;
    if (Math.random() < dt) onomatopeeLegere('GLOUB !', w.p, '#9adfff', 2);
    if (w.hp <= 0) return killWolf(w, 'noyade');
  }
  const ok = q => Planete.estTerre(q) && wolfCanEnter(w, q);
  if (w.eatT > 0) {
    w.eatT -= dt;
    w.job = 7;
    w.hidden = false;
    if (Math.random() < dt * 2.5) lancerGerbe(0, w.p, ['#ffffff', '#f4ecd8'], 1, 0.35, 0.7, 0.7, 0.05, 2.2);
    if (Math.random() < dt * 0.4) onomatopeeLegere('GNAC GNAC', w.p, '#ff8a6a', 2.5);
    return;
  }
  if (w.flee > 0) {
    w.job = 9;
    w.flee -= dt;
    w.hidden = false;
    const tg = new V3().copy(w.p).multiplyScalar(Math.cos(0.3)).addScaledVector(w.head, Math.sin(0.3)).normalize();
    Animal.marcherVers(w, tg, 0.1, dt, ok);
    if (w.flee <= 0) w.done = true;
    return;
  }
  if (cochons.length && pigWolf(w, dt)) return;
  if (w.love && loveMove(w, dt)) return;
  w.actT -= dt;
  w.obsT -= dt;
  w.memT -= dt;
  if (w.obsT <= 0) {
    w.obsT = rnd(0.8, 1.2);
    observe(w, loups);
  }
  if (w.memT <= 0) {
    w.memT = 3;
    w.st = wstate(w);
    remember(w, w.st, w.act, 1, { self: 1 });
  }
  if (w.actT <= 0 || w.done) chooseWolf(w);
  const night = Horloge.faitNuit(w.p),
    sp = night ? 0.062 : 0.05;
  if (w.howl > 0) {
    w.howl -= dt;
    w.job = 8;
    return;
  }
  if (w.act !== 2) w.called = 0;
  switch (w.act) {
    case 0: {
      w.job = 1;
      const hungry = w.hunger > 1;
      if (w.hunger > 0.7) {
        const rb = rabbitNear(w, 0.22);
        if (rb) {
          w.job = 2;
          chaseRabbit(w, rb, sp, dt, ok);
          break;
        }
      }
      if (!w.tg || Animal.marcherVers(w, w.tg, hungry ? 0.045 : 0.03, dt, ok)) {
        w.tg = null;
        if (hungry) {
          let c = null;
          for (const x of colonies) if (x.pop > 0 && (!c || x.p.dot(w.p) > c.p.dot(w.p))) c = x;
          if (c) {
            const q = toward(w.p, c.p, Math.min(0.35, Math.max(0.05, Math.acos(clamp(w.p.dot(c.p), -1, 1)) - protR(c) - 0.2)));
            if (ok(q)) w.tg = q;
          }
        }
        if (!w.tg) w.tg = Sphere.autourDe(w.p, 0.35, ok, 10);
      }
      if (!w.tg) w.done = true;
      break;
    }
    case 1: {
      const prey = findPrey(w, smell(w));
      if (!prey) {
        const rb = w.hunger > 0.4 && rabbitNear(w, smell(w) * 0.8);
        if (rb) {
          w.job = 2;
          chaseRabbit(w, rb, sp, dt, ok);
          break;
        }
        w.done = true;
        break;
      }
      w.job = 2;
      hunt(w, prey, sp, dt, ok);
      break;
    }
    case 2: {
      const mate = Sphere.plusProche(loups, w.p, 0.8, o => o !== w && !o.gone && !o.flee);
      if (mate && w.p.dot(mate.p) < Math.cos(0.07)) {
        w.job = 1;
        Animal.marcherVers(w, mate.p, sp * 1.2, dt, ok);
        break;
      }
      const prey = findPrey(w, smell(w) + 0.1);
      if (!prey) {
        const rb = w.hunger > 0.4 && rabbitNear(w, smell(w));
        if (rb) {
          w.job = 2;
          chaseRabbit(w, rb, sp, dt, ok);
          break;
        }
        w.done = true;
        break;
      }
      if (!w.called && mate) {
        w.called = 1;
        w.howl = 1.3;
        onomatopeeLegere('AOUUUH !', w.p, '#c9d2ff', 5);
        break;
      }
      w.job = 2;
      hunt(w, prey, sp * 1.1, dt, ok);
      break;
    }
    case 3: {
      if (!w.spot) {
        w.spot = ambushSpot(w);
        if (!w.spot) {
          w.done = true;
          break;
        }
      }
      if (w.p.dot(w.spot) < Math.cos(0.015)) {
        w.job = 1;
        w.hidden = false;
        Animal.marcherVers(w, w.spot, sp, dt, ok);
        break;
      }
      w.hidden = true;
      w.job = 3;
      const prey = findPrey(w, 0.16);
      if (prey) {
        if (!w.pounced) {
          w.pounced = 1;
          onomatopeeLegere('HOP !', w.p, '#ff8a6a', 2);
        }
        w.hidden = false;
        w.job = 4;
        hunt(w, prey, 0.09, dt, ok);
      } else w.pounced = 0;
      break;
    }
    case 4: {
      let c = colonies[0];
      for (const x of colonies) if (x.p.dot(w.p) > c.p.dot(w.p)) c = x;
      const r = protR(c),
        edge = toward(c.p, w.p, r + 0.025);
      if (w.p.dot(c.p) < Math.cos(r + 0.045)) {
        const prey = findPrey(w, 0.2);
        w.job = prey ? 2 : 1;
        if (prey) hunt(w, prey, sp, dt, ok);
        else Animal.marcherVers(w, edge, sp, dt, ok);
        break;
      }
      const prey = findPrey(w, 0.3);
      if (prey) {
        w.job = 2;
        hunt(w, prey, sp, dt, ok);
        break;
      }
      w.job = 10;
      if (!w.sideH) w.sideH = toward(w.p, c.p, 0.01);
      w.head.copy(w.sideH).sub(w.p).addScaledVector(w.p, -w.p.dot(w.sideH));
      if (w.head.lengthSq() < 1e-9) w.head.copy(Sphere.capAuHasard(w.p));
      w.head.normalize();
      w.sideH = null;
      if (night && Math.random() < dt * 0.05) {
        w.howl = 1.8;
        onomatopeeLegere('AOUUUH !', w.p, '#c9d2ff', 6);
      }
      if (c.bld.palissade && !c.bld.muraille && ((night && denTech(d, 2)) || w.horde)) {
        w.job = 5;
        if ((w.gn = (w.gn || 0) + dt) > 0.45) {
          w.gn = 0;
          lancerGerbe(0, toward(w.p, c.p, 0.02), ['#a8743f', '#c89660'], 2, 0.7, 1, 0.7, 0.06, 3);
          onomatopeeLegere('CRAC !', w.p, '#e2b07a', 2.5);
        }
        c.palHp -= dt * 4;
        c.alertT = 8;
        if (c.palHp <= 0) {
          c.bld.palissade = 0;
          c.palHp = 0;
          ecrireAuJournal(`Les loups abattent la palissade de ${c.name} !`, c);
          onomatopee('CRAAAC !', c.p, '#ff5a3c', 1.5);
          signal(w, 1);
          buildHome(c);
        }
      }
      break;
    }
    case 5:
      if (w.p.dot(d.p) > Math.cos(0.04)) {
        w.job = 6;
        if (w.hunger > 0.5 && d.food >= 1) {
          d.food -= 1;
          w.hunger = 0;
          w.eatT = 2.5;
          signal(w, 0.3);
          w.done = true;
        } else if (w.hunger > 0.5) {
          signal(w, -0.2);
          w.done = true;
        } else if ((w.rest += dt) > 6) w.done = true;
      } else {
        w.job = 1;
        Animal.marcherVers(w, d.p, sp, dt, ok);
      }
      break;
  }
}
