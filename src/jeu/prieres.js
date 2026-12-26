/* ---------- Prières ---------- */
const sated = c => {
  let n = 0,
    k = 0;
  for (const s of moutons)
    if (s.col === colonies.indexOf(c)) {
      n++;
      if (s.hunger < 0.5) k++;
    }
  return n ? k / n : 1;
};
const wolfNear = c => loups.some(w => !w.gone && w.p.dot(c.p) > Math.cos(0.6));
const PRAYERS = {
  faim: {
    w: 2,
    ok: c => sated(c) < 0.5,
    make: c => ({
      txt: 'Nos ventres crient famine !',
      hint: 'Bénissez ceux qui broutent le jour, et ceux qui font les foins pour le râtelier du soir.',
      dur: 75
    }),
    prog: c => [Math.round(sated(c) * c.pop), Math.ceil(c.pop * 0.75)],
    unit: ' rassasiés'
  },
  res: {
    w: 2,
    ok: c => true,
    make: c => {
      const r = c.tech.has('pierre') && c.res.pierre < c.res.bois / 3 ? 'pierre' : 'bois',
        n = 8 + 4 * c.era;
      return {
        r,
        n,
        base: c.dep[r],
        txt: `Il nous faut ${n} ${r} !`,
        hint: `Bénissez les porteurs de ${r} sur le chemin de la bergerie.`,
        dur: 100
      };
    },
    prog: (c, p) => [c.dep[p.r] - p.base, p.n],
    unit: ''
  },
  loup: {
    w: 4,
    ok: wolfNear,
    make: c => ({
      base: c.repel + c.wk,
      txt: 'Chasse ce loup qui rôde !',
      hint: 'Punissez le loup (foudre), ou bénissez ceux qui le chargent.',
      dur: 60
    }),
    prog: (c, p) => [c.repel + c.wk - p.base, 1],
    unit: ''
  },
  garde: {
    w: 1.5,
    ok: c => c.tech.has('vigilance'),
    make: c => ({
      txt: 'Que deux d’entre nous montent la garde !',
      hint: 'Bénissez ceux qui montent la garde autour du village.',
      dur: 90
    }),
    prog: (c, p) => {
      const n = moutons.filter(s => s.col === colonies.indexOf(c) && s.act === 11).length;
      p.best = Math.max(p.best || 0, n);
      return [p.best, 2];
    },
    unit: ''
  },
  chantier: {
    w: 1.5,
    ok: c => !!c.site,
    make: c => ({
      t: c.site.t,
      base: c.bld[c.site.t],
      txt: `Que s’achève notre chantier : ${BLD[c.site.t].n.toLowerCase()} !`,
      hint: 'Bénissez les bâtisseurs au travail.',
      dur: 120
    }),
    prog: (c, p) => [c.bld[p.t] - p.base, 1],
    unit: ''
  },
  agneaux: {
    w: 1,
    ok: c => c.pop >= 2 && c.pop < capOf(c) - 2,
    make: c => ({
      base: c.births,
      txt: 'Bénis-nous de deux agneaux !',
      hint: 'Rassasiés et rentrés la nuit, ils font des petits.',
      dur: 150
    }),
    prog: (c, p) => [c.births - p.base, 2],
    unit: ''
  },
  feu: {
    w: 6,
    ok: c => !!fireNear(c.p, 0.4),
    make: c => ({ txt: 'Au feu ! Au feu !', hint: 'Bénissez les flammes pour les éteindre, ou priez pour la pluie.', dur: 45 }),
    prog: c => [fireNear(c.p, 0.4) ? 0 : 1, 1],
    unit: ''
  },
  nage: {
    w: 1.5,
    ok: c => c.water,
    make: c => ({
      base: c.swims,
      txt: 'Apprends-nous à nager !',
      hint: "Au Ralenti, bénissez les nageurs… avant qu'ils coulent.",
      dur: 120
    }),
    prog: (c, p) => [c.swims - p.base, 2],
    unit: ''
  }
};
function newPrayer(c) {
  const ks = Object.keys(PRAYERS).filter(k => k !== c.lastK && PRAYERS[k].ok(c));
  if (!ks.length) {
    c.prayT = 10;
    return;
  }
  let r = Math.random() * ks.reduce((a, k) => a + PRAYERS[k].w, 0),
    k = ks[0];
  for (const x of ks)
    if ((r -= PRAYERS[x].w) <= 0) {
      k = x;
      break;
    }
  const pr = Object.assign({ k, v: 0, n: 1 }, PRAYERS[k].make(c));
  pr.left = pr.dur;
  c.prayer = pr;
  [pr.v, pr.n] = PRAYERS[k].prog(c, pr);
  pr.lv = pr.v;
  ecrireAuJournal(`${c.name} prie : « ${pr.txt} »`, c);
  announce(`${c.name} prie : ${pr.txt}`);
  onomatopee('Ô GRAND BÉLIER !', c.p, '#ffffff', 1);
}
function prayTick(c, dt) {
  if (!c.pop) {
    c.prayer = null;
    return;
  }
  const pr = c.prayer;
  if (!pr) {
    if ((c.prayT -= dt * (c.alertT > 0 ? 2 : 1)) <= 0) newPrayer(c);
    return;
  }
  const was = pr.left;
  pr.left -= dt;
  [pr.v, pr.n] = PRAYERS[pr.k].prog(c, pr);
  if (pr.v > pr.lv && pr.v < pr.n) onomatopee(`${pr.v}/${pr.n} !`, c.p, '#ffffff', 0.8);
  pr.lv = Math.max(pr.lv, pr.v);
  if (was > 15 && pr.left <= 15 && pr.v < pr.n) onomatopee('VITE !', c.p, '#ff8a6a', 1.1);
  if (pr.v >= pr.n) {
    const rew = Math.round((18 + 14 * clamp(1 - c.pop / 12, 0, 1)) * TUNE.reward);
    compteurs.prayOk++;
    gainFaith(rew);
    c.piety = Math.min(1, c.piety + 0.15);
    c.prayer = null;
    c.prayT = rnd(25, 45);
    c.lastK = pr.k;
    ecrireAuJournal(`Prière exaucée à ${c.name} ! +${rew} foi`, c);
    announce(`Prière exaucée à ${c.name}, plus ${rew} foi.`);
    onomatopee('GLOIRE !', c.p, '#ffd23f', 1.5);
    fxBeam(c.p);
  } else if (pr.left <= 0) {
    compteurs.prayKo++;
    natAdd('col', 0.08);
    c.wrath = (c.wrath || 0) + 0.3;
    c.piety -= 0.2;
    c.prayer = null;
    c.prayT = rnd(25, 45);
    c.lastK = pr.k;
    onomatopee('BOUH…', c.p, '#c3c8d2', 1.3);
    if (c.piety <= 0) {
      c.piety = 0.3;
      const m = moutons.filter(s => s.col === colonies.indexOf(c) && s !== prophete);
      if (m.length > 2) {
        const x = pick(m);
        x.alive = false;
        if (choisi === x) choisi = null;
        ecrireAuJournal(`${x.name} renie le Grand Bélier et quitte ${c.name}`, c);
      }
    } else ecrireAuJournal(`${c.name} doute de vous…`, c);
    announce(`Prière non exaucée à ${c.name}.`);
  }
}
const riteTxt = i => `${cap(ctxTxt((i / NA) | 0))}, ${ACTS[i % NA]}`;
function riteTick(c, mem, dt) {
  for (let i = 0; i < c.div.length; i++) {
    c.div[i] *= 0.995;
    c.nat[i] *= 0.995;
    c.divN[i] *= 0.995;
    c.natN[i] *= 0.995;
  }
  if (!c.rites.size) return;
  c.piety = Math.min(1, c.piety + 0.002 * c.rites.size);
  if ((c.riteT -= dt) > 0) return;
  c.riteT = rnd(40, 60);
  const i = pick([...c.rites.keys()]),
    tp = c.totem || c.p;
  const who = mem.filter(
    s => s.grow > 0.5 && !s.wet && s.p.dot(c.p) > Math.cos(protR(c) + 0.05) && ![4, 6].includes(s.act) && !(stateOf(s) & 2)
  );
  if (who.length < 2) return;
  for (const s of who) {
    s.ritual = 7;
    remember(s, (i / NA) | 0, i % NA, 0.9, { who: 'le rite', rite: 1 });
  }
  c.piety = Math.min(1, c.piety + 0.04);
  onomatopee('TAM-TAM !', tp, '#ffb13b', 1.1);
  ecrireAuJournal(`Rite à ${c.name} : « ${riteTxt(i)} » (${plural(who.length, 'danseur')})`, c);
}
function discover(c, t) {
  c.tech.add(t.id);
  ecrireAuJournal(`${c.name} découvre : ${t.n} !`, c);
  announce(`${c.name} découvre : ${t.n}`);
  onomatopee('EURÊKA !', c.p, '#8fd3ff', 1.3);
  fxPuff(c.p, '#ffd25a');
  if (t.id === 'agri') {
    ensureField(c);
    if (c.field) ecrireAuJournal(`${c.name} trace son premier champ sur la terre fertile`, c);
  }
  buildHome(c);
}
function stockTick(c, ci, mem) {
  for (const r of RES) {
    const k = capR(c, r);
    if (c.res[r] > k) {
      c.res[r] -= Math.max(0.2, (c.res[r] - k) * 0.08);
      if (!c.spillT || T - c.spillT > 40) {
        c.spillT = T;
        ecrireAuJournal(
          `${c.name} n'a plus de place pour ${r === 'foin' ? 'le foin' : r === 'laine' ? 'la laine' : 'le ' + r} : il se perd`,
          c
        );
        onomatopeeLegere('PLUS DE PLACE !', c.p, '#e0a050', 8);
      }
    }
  }
  if (!c.bld.grenier && c.res.foin > 6) c.res.foin -= 0.006;
  c.cold = false;
  if (ecosysteme.si === 3 && Horloge.faitNuit(c.p) && c.pop) {
    const burn = 0.012 * c.pop;
    if (c.res.bois >= burn) {
      c.res.bois -= burn;
      if (Math.random() < 0.06) onomatopeeLegere('CRÉPITE…', c.p, '#ffb13b', 12);
    } else {
      c.cold = true;
      for (const s of mem) s.hunger += 0.006;
      if (!c.coldT || T - c.coldT > 45) {
        c.coldT = T;
        ecrireAuJournal(`On gèle à ${c.name} : plus de bois pour le feu !`, c);
        onomatopee('BRRR !', c.p, '#b9e4ff', 1.2);
      }
    }
  }
  if (c.bld.autel && c.res.laine >= 1 && (c.autelT = (c.autelT || 0) + 1) >= 12) {
    c.autelT = 0;
    c.res.laine -= 1;
    gainFaith(2);
    c.piety = Math.min(1, c.piety + 0.01);
    onomatopeeLegere('OFFRANDE !', c.p, '#ffd23f', 6);
  }
  if (c.bld.puits && ecosysteme.dry > 0.2) for (const g of herbes) if (g.p.dot(c.p) > Math.cos(0.28)) g.wet = Math.max(g.wet || 0, 3);
  if (c.bld.puits && c.field) c.field.wet = Math.max(c.field.wet || 0, 2);
  if (c.bld.jardin) for (const g of herbes) if (g.p.dot(c.p) > Math.cos(0.22)) g.bloom = Math.max(g.bloom || 0, 3);
}
function wayTick(c, ci, dt) {
  for (const k of WAYK) {
    const n = wayTier(c, k);
    if (n >= 4 || c.way[k] < WAY_AT[n]) continue;
    const t = TECHS.find(x => x.way === k && !c.tech.has(x.id));
    if (!t || (t.doct && c.doct)) continue;
    c.tech.add(t.id);
    if (t.doct) c.doct = k;
    const W = WAYS[k];
    ecrireAuJournal(t.doct ? `${c.name} embrasse la ${W.v} : ${t.n} !` : `${c.name} évolue sur la ${W.v} : ${t.n}`, c);
    announce(`${c.name} : ${t.n}`);
    onomatopee(t.doct ? 'DOCTRINE !' : 'ÉVOLUTION !', c.p, W.c, t.doct ? 1.7 : 1.25);
    fxBeam(c.p, W.c);
    buildHome(c);
  }
  if (c.tech.has('transhumance'))
    for (const g of herbes) if (g.amount < 1 && g.p.dot(c.p) > Math.cos(0.3)) g.amount = Math.min(1, g.amount + dt * 0.012);
  if (c.tech.has('paix'))
    for (const w of loups)
      if (!w.gone && !w.flee && w.p.dot(c.p) > Math.cos(0.45) && ![2, 4, 5].includes(w.job) && w.hunger < 0.7 && chiens.length < MAXD) {
        w.tame = (w.tame || 0) + dt * 0.015;
        if (w.tame >= 1) makeDogFrom(w);
      }
  if (c.tech.has('regne')) {
    for (const w of loups)
      if (!w.gone && !w.flee && w.p.dot(c.p) > Math.cos(protR(c) + 0.35)) {
        scare(w, c.p, -0.4);
        onomatopeeLegere('DÉGAGE !', w.p, '#ff8a6a', 3);
      }
    let d0 = null;
    for (const d of tanieres) if (!d0 || d.p.dot(c.p) > d0.p.dot(c.p)) d0 = d;
    if (d0) d0.kills = Math.max(0, d0.kills - dt * 0.01);
  }
}
function colonyTick(c, ci, dt) {
  c.alertT -= dt;
  const mem = moutons.filter(s => s.col === ci);
  c.pop = mem.length;
  if (!c.pop && dt) {
    c.emptyT = (c.emptyT || 0) + dt;
    if (c.emptyT === dt) ecrireAuJournal(`${c.name} est déserte…`, c);
    if (c.emptyT > 60) {
      c.emptyT = 0;
      for (let i = 0; i < 3; i++) makeSheep(ci, Sphere.autourDe(c.p, HOMER, Planete.estTerre, 20) || c.p, c.q, 30);
      ecrireAuJournal(`Des moutons errants s'installent à ${c.name}`, c);
    }
  } else c.emptyT = 0;
  if (c.site && dt) {
    const st = c.site;
    if (st.prog > (st.last || 0)) {
      st.last = st.prog;
      st.idle = 0;
    } else if ((st.idle = (st.idle || 0) + dt) > 90) {
      st.idle = 0;
      st.p = Sphere.autourDe(c.p, 0.07, Planete.estTerre, 30) || c.p.clone();
      buildHome(c);
    }
  }
  plan(c);
  if (dt) {
    prayTick(c, dt);
    riteTick(c, mem, dt);
  }
  for (const d of decoys) {
    if (d.t <= 0 || d.p.dot(c.p) < Math.cos(protR(c) + 0.3)) continue;
    c.alertT = Math.max(c.alertT, 4);
    const g = mem.filter(s => s.act === 11 && s.grow > 0.8 && s.p.dot(d.p) > Math.cos(0.15));
    if (g.length) {
      popDecoy(d);
      onomatopee('OUSTE !', d.p, '#ffe14a');
      for (const s of g) signal(s, 0.6);
    }
  }
  if (dt) {
    wayTick(c, ci, dt);
    stockTick(c, ci, mem);
    if (c.tech.has('agri') && !c.field) {
      ensureField(c);
      if (c.field) buildHome(c);
    }
  }
  for (const t of TECHS)
    if (t.disc && !c.tech.has(t.id) && (t.id !== 'pierre' || c.tech.has('charpente'))) {
      const [v, n] = t.prog(c);
      if (v >= n) discover(c, t);
    }
  if (
    c.era < 4 &&
    ERAS[c.era].g.every(g => {
      const [v, n] = goalVal(c, g);
      return v >= n;
    })
  ) {
    c.era++;
    announce(`${c.name} entre dans l'ère ${eraName(c)}`);
    ecrireAuJournal(c.era === 4 ? `${c.name} devient : ${eraName(c)} !` : `${c.name} entre dans l'ère : ${eraName(c)}`, c);
    fxBeam(c.p);
    onomatopee('HOURRA !', c.p, '#ffd23f', 1.7);
    buildHome(c);
  }
  for (const w of loups) {
    if (w.gone || w.flee || w.p.dot(c.p) < Math.cos(protR(c) + 0.3)) continue;
    if (c.bld.tour) c.alertT = 8;
    if (w.p.dot(c.p) < Math.cos(protR(c) + 0.12)) continue;
    const guards = mem.filter(s => s.act === 11 && s.grow > 0.8 && s.p.dot(w.p) > Math.cos(0.15)).length;
    const pack = loups.filter(o => !o.gone && o.p.dot(w.p) > Math.cos(0.1)).length;
    const def = (guards + (c.bld.tour ? 2 : 0)) * (c.tech.has('phalange') ? 2 : 1);
    if (def > 0) {
      c.alertT = 8;
      if (def >= pack) {
        onomatopee('OUSTE !', w.p, '#ffe14a');
        scare(w, c.p, -0.5);
        c.repel++;
        wayXP(c, 'agr', 0.2);
        for (const s of mem) if (s.act === 11 && s.p.dot(w.p) > Math.cos(0.2)) signal(s, 0.6);
        if (T - (c.lastScare || -99) > 10) {
          c.lastScare = T;
          ecrireAuJournal(`${guards ? 'Les gardiens' : 'La tour'} de ${c.name} chasse${guards ? 'nt' : ''} ${w.name}`, c);
        }
      }
    }
  }
}
function breed() {
  colonies.forEach((c, ci) => {
    if (c.pop >= capOf(c) || moutons.length >= MAXS || !Horloge.faitNuit(c.p)) return;
    const ready = moutons.filter(
      s => s.col === ci && s.cd <= 0 && s.age > 25 && s.hunger < 0.7 && !s.wet && !(s.frus > 0) && s.p.dot(c.p) > Math.cos(protR(c))
    );
    if (ready.length < 2 || Math.random() > 0.4) return;
    {
      const cp = ready.find(s => s.love && s.love.col === ci && ready.includes(s.love));
      if (cp && Math.random() < 0.7) {
        birth(cp, cp.love, c);
        return;
      }
    }
    const a = ready.splice(Math.floor(Math.random() * ready.length), 1)[0];
    birth(a, pick(ready), c);
  });
}
function denTick(d) {
  const st = DEN_AT.reduce((k, v, i) => (d.kills >= v ? i : k), 0);
  if (st !== d.stage) {
    if (st > d.stage)
      ecrireAuJournal(`La tanière ${d.name} devient : ${DEN_ST[st].toLowerCase()}${st ? ` (${WTECH[st - 1].n.toLowerCase()})` : ''}`, {
        ui: '#8a8f98'
      });
    d.stage = st;
    buildDen(d);
  }
  if (T > d.spawnT) {
    d.spawnT = T + Math.max(14, 30 - d.stage * 5);
    const n = loups.filter(w => w.den === tanieres.indexOf(d)).length;
    const cp = loups.find(
      w => !w.gone && w.love && !(w.frus > 0) && w.den === tanieres.indexOf(d) && w.love.den === w.den && w.p.dot(d.p) > Math.cos(0.25)
    );
    if (loups.length < MAXW && n < DEN_MAX[d.stage] && (n === 0 || d.food >= 1 + n || (cp && d.food >= (1 + n) * 0.9))) {
      if (n) d.food = Math.max(0, d.food - (cp ? (1 + n) * 0.9 : 1 + n));
      if (cp && n) ecrireAuJournal(`${cp.name} et ${cp.love.name} ont un louveteau`, { ui: '#8a8f98' });
      const w = makeWolf(d, d.p);
      let c = colonies[0];
      for (const x of colonies) if (x.p.dot(d.p) > c.p.dot(d.p)) c = x;
      ecrireAuJournal(`${w.name} sort de la tanière ${d.name}`, { ui: '#8a8f98' });
      onomatopee('AOUUUH !', d.p, '#d7dbe3', 1.2);
    }
  }
}
function rivalTick(dt) {
  if (!TUNE.rival || mode === 'tuto' || mode === 'cine' || (!loups.length && !chiens.length) || (mode === 'sandbox' && T < 180)) return;
  rival.foi = Math.min(100, rival.foi + dt * (0.4 + 0.15 * tanieres.reduce((k, d) => k + d.stage, 0)) * TUNE.rival);
  if (chiens.length && tanieres.length && rival.foi >= 25 && (rival.dcd = (rival.dcd ?? 20) - dt) <= 0) {
    const d = chiens.find(d => !d.gone && Horloge.faitNuit(d.p));
    if (d) {
      rival.dcd = rnd(28, 45) / TUNE.rival;
      rival.foi -= 25;
      d.loyal -= 0.45;
      d.glow = -1;
      fxBeam(d.p, '#ff3b2f');
      onomatopee('VIENS, MON FILS…', d.p, '#ff5a3c', 1.1);
      ecrireAuJournal(
        `Le Grand Loup appelle ${d.name} (fidélité ${Math.max(0, Math.round(d.loyal * 100))} %) : bénissez-le !`,
        colonies[d.col]
      );
      announce(`Le Grand Loup appelle ${d.name}`);
      if (d.loyal <= 0) dogRevert(d);
      return;
    }
  }
  if ((rival.cd -= dt) > 0 || rival.foi < 20) return;
  const w = loups.find(w => !w.gone && !w.flee && w.act >= 1 && w.act <= 4 && findPrey(w, 0.5));
  if (!w) return;
  rival.foi -= 20;
  rival.cd = rnd(25, 45) / TUNE.rival;
  let n = 0;
  for (const o of loups)
    if (!o.gone && o.p.dot(w.p) > Math.cos(0.28)) {
      signal(o, 1.5);
      n++;
    }
  fxBeam(w.p, '#ff3b2f');
  onomatopee('HOUUU !', w.p, '#ff5a3c', 1.3);
  ecrireAuJournal(`Le Grand Loup bénit ${plural(n, 'chasseur')}`, { ui: '#b0303a' });
}
function avgQ(list, len) {
  const q = new Float32Array(len);
  for (const e of list) for (let i = 0; i < len; i++) q[i] += e.Q[i] / list.length;
  return q;
}
function traditions() {
  colonies.forEach((c, ci) => {
    const mem = moutons.filter(s => s.col === ci),
      q = avgQ(mem, 8 * NA);
    c.q = q;
    for (let i = 0; i < q.length; i++) {
      if (mem.length >= 3 && q[i] > 0.55 && !c.tr.has(i)) {
        c.tr.add(i);
        ecrireAuJournal(`Nouvelle tradition à ${c.name} : « ${cap(ctxTxt((i / NA) | 0))}, ${ACTS[i % NA]} »`, c);
      } else if (c.tr.has(i) && (q[i] < 0.35 || mem.length < 2)) c.tr.delete(i);
      if (mem.length >= 3 && q[i] > 0.6 && !c.rites.has(i) && c.rites.size < 3 && c.div[i] > TUNE.rite && c.div[i] > 2 * c.nat[i]) {
        c.rites.set(i, { since: T });
        c.riteT = 12;
        buildHome(c);
        ecrireAuJournal(`Superstition à ${c.name} : « ${riteTxt(i)} » porte bonheur. Un rite est né !`, c);
        announce(`Superstition à ${c.name} : ${riteTxt(i)}. Un rite est né.`);
        onomatopee('UN RITE EST NÉ !', c.p, '#ffd23f', 1.3);
      } else if (c.rites.has(i) && (q[i] < 0.2 || mem.length < 2)) {
        c.rites.delete(i);
        c.piety = Math.max(0, c.piety - 0.1);
        buildHome(c);
        ecrireAuJournal(`${c.name} abandonne le rite « ${riteTxt(i)} » : crise de foi`, c);
        announce(`${c.name} abandonne un rite.`);
        onomatopee('SACRILÈGE !', c.p, '#c3c8d2', 1.1);
      }
      if (mem.length >= 3 && q[i] < -0.6 && !c.taboos.has(i) && c.taboos.size < 3 && c.divN[i] > TUNE.rite && c.divN[i] > 2 * c.natN[i]) {
        c.taboos.add(i);
        ecrireAuJournal(`Tabou à ${c.name} : « ${riteTxt(i)} » est désormais interdit !`, c);
        announce(`Tabou à ${c.name} : ${riteTxt(i)}.`);
        onomatopee('TABOU !', c.p, '#ff8a6a', 1.3);
      } else if (c.taboos.has(i) && q[i] > -0.25) {
        c.taboos.delete(i);
        ecrireAuJournal(`${c.name} oublie le tabou « ${riteTxt(i)} »`, c);
      }
    }
  });
  const wq = loups.length ? avgQ(loups, 8 * WNA) : null;
  wolfQ = wq;
}
let skyCls = '';
const deaths = {};

function sim(dt) {
  T += dt;
  heureDuMonde += dt * czDayK * journeeEntiere.ralentir();
  {
    const rg = dt * (0.3 + colonies.reduce((k, c) => k + c.pop * 0.03 * (0.4 + c.piety), 0));
    compteurs.gain += Math.max(0, Math.min(rg, 100 - foi));
    foi = Math.min(100, foi + rg);
  }
  for (const b of baits) b.t -= dt;
  for (const d of decoys) {
    d.t -= dt;
    d.moving = 0;
    let c = colonies[0];
    for (const x of colonies) if (x.p.dot(d.p) > c.p.dot(d.p)) c = x;
    if (c && d.p.dot(c.p) < Math.cos(protR(c) + 0.05))
      Animal.marcherVers(d, toward(c.p, d.p, protR(c) + 0.04), 0.018, dt, Planete.estTerre);
  }
  if (baits.some(b => b.t <= 0 || b.bites <= 0))
    baits = baits.filter(b => {
      if (b.t > 0 && b.bites > 0) return true;
      scene.remove(b.m);
      fxPuff(b.p, '#ffd25a');
      return false;
    });
  if (decoys.some(d => d.t <= 0))
    decoys = decoys.filter(d => {
      if (d.t > 0) return true;
      scene.remove(d.m);
      return false;
    });
  if (prophete && (preachT -= dt) <= 0) {
    preachT = 12;
    preach(prophete);
  }
  if (lapins.length < 4 && ecosysteme.grow >= 0.9 && (rabbitImmT -= dt) <= 0) {
    rabbitImmT = 120;
    seedRabbits(1);
  }
  const ang = ((cine ? cine.sunT : clk()) / DAY) * TAU;
  directionDuSoleil.set(Math.cos(ang), 0.35, Math.sin(ang)).normalize();
  for (const s of moutons)
    if (s.alive) {
      updSheep(s, dt);
      for (let i = 0; i < s.Q.length; i++) s.Q[i] *= 1 - 0.004 * dt;
      const rs = colonies[s.col] && colonies[s.col].rites;
      if (rs && rs.size) for (const i of rs.keys()) s.Q[i] /= 1 - 0.004 * dt;
    }
  for (const w of loups)
    if (!w.gone) {
      updWolf(w, dt);
      for (let i = 0; i < w.Q.length; i++) w.Q[i] *= 1 - 0.003 * dt;
    }
  for (const d of chiens) if (!d.gone) updDog(d, dt);
  if (chiens.some(d => d.gone)) chiens = chiens.filter(d => !d.gone);
  if (mode === 'sandbox' && commence && !petitsCochons.arrived && T > 45 && colonies.length) spawnPigs();
  if (petitsCochons.backT > 0 && (petitsCochons.backT -= dt) <= 0) spawnPigs();
  for (const pg of cochons) if (pg.alive) updPig(pg, dt);
  moutons = moutons.filter(s => s.alive);
  loups = loups.filter(w => !w.gone);
  ecosysteme.battre(dt);
  grassTick(dt);
  weatherTick(dt);
  for (const r of lapins) if (r.alive) r.vivreSaJournee(dt);
  if (lapins.some(r => !r.alive)) lapins = lapins.filter(r => r.alive);
  faunaTick(dt);
  for (const c of colonies) {
    const f = c.field;
    if (!f) continue;
    if (f.tend > 0) f.tend = Math.max(0, f.tend - dt / 25);
    if (f.wet > 0) f.wet -= dt;
    if (f.sown && f.g < 1) {
      f.g = Math.min(
        1,
        f.g +
          (dt / 75) *
            (1 + Math.min(f.tend || 0, 1.6)) *
            Math.min(1.3, ecosysteme.grow + 0.15) *
            (f.wet > 0 ? 1.6 : 1) *
            (c.tech.has('irrig') ? 1.4 : 1) *
            (Planete.estDesert(f.p) ? 0.1 : 1)
      );
      if (f.g >= 1) {
        f.stock = f.full = Math.round((10 + 4 * c.era) * (c.bld.moulin ? 1.5 : 1));
        onomatopee('C’EST MÛR !', f.p, '#ffd23f', 0.8);
      }
    }
  }
  treeTick(dt);
  catastrophes.dessiner(dt);
  colonies.forEach((c, ci) => {
    if (c.tech.has('tonte'))
      for (const s of moutons)
        if (s.col === ci && s.p.dot(c.p) > COS_HOME && Horloge.faitNuit(s.p)) c.res.laine += dt * 0.012 * (hasT(s, 'laineux') ? 2 : 1);
  });
  if (T > nextGrass) {
    nextGrass = T + 3;
    if (herbes.length < 80 && Math.random() < ecosysteme.grow * 0.7) {
      const p = Sphere.lieuAuHasard();
      if (Planete.convientALHerbe(p)) teintesDeNuit.herbe(p, 0.3);
    }
  }
  if ((sec -= dt) <= 0) {
    sec = 1;
    colonies.forEach((c, ci) => colonyTick(c, ci, 1));
    breed();
    tanieres.forEach(denTick);
    rivalTick(1);
    natTick(1);
    lesBarrages.battreUneFois();
    loveTick1();
    dayTick();
    achTick();
    if (scen && !scen.done) scenTick();
    if (Math.floor(T) % 5 === 0) {
      compteurs.samples.push({ T, g: compteurs.gain, s: compteurs.spent });
      if (compteurs.samples.length > 14) compteurs.samples.shift();
    }
  }
  if ((slow -= dt) <= 0) {
    slow = 2;
    traditions();
  }
  if (mode === 'cozy') contemplation.vivre(dt);
}
