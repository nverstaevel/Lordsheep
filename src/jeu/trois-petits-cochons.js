/* ---------- v25 : les trois petits cochons ---------- */
class Cochon extends Animal {}
const PIGT = {
  paille: { n: 'paille', need: 'foin', amt: 6, hp: 1 },
  bois: { n: 'bois', need: 'bois', amt: 10, hp: 3 },
  brique: { n: 'brique', need: 'pierre', amt: 14, hp: 99 }
};
const PIGN = { paille: 'Paillette', bois: 'Copeau', brique: 'Mortier' },
  PIGC = { paille: '#fff4c8', bois: '#ffe6d2', brique: '#ffd6d6' };
const RESL = { foin: 'du foin', bois: 'du bois', pierre: 'de la pierre', laine: 'de la laine' };
const WLEARN = { souffle: 8, enfonce: 10, deguise: 20 };
const WPIG = [
  { k: 'souffle', n: 'Souffler', d: 'Un loup seul souffle une maison de paille.', how: 'Rôder devant une maison de paille' },
  { k: 'enfonce', n: 'Enfoncer à plusieurs', d: 'À trois loups, une porte en bois cède.', how: 'Assiéger une maison de bois à deux' },
  {
    k: 'deguise',
    n: 'Déguisement de Mère-Grand',
    d: 'Châle et bonnet : on se fait ouvrir… et les moutons ne fuient plus.',
    how: 'Se casser les dents sur la brique'
  }
];
let cochons = [];
class PetitsCochons {
  camp = null;
  arrived = false;
  backT = 0;
  gen = 0;

  cochon(pg, why) {
    pg.alive = false;
    pg.in = null;
    pg.market = null;
    lancerGerbe(0, pg.p, ['#f6b3c1', '#e0788e', '#ffffff'], 12, 1, 1.2, 1, 0.06, 2);
    ecrireAuJournal(`${pg.name} : ${why}`, { ui: '#e0788e' });
    compteurs.pigsDead = (compteurs.pigsDead || 0) + 1;
    if (!cochons.some(x => x.alive)) {
      this.backT = 240;
      ecrireAuJournal('Plus un seul petit cochon… Une autre famille viendra peut-être, si les loups se calment.', { ui: '#e0788e' });
    }
  }

  enHtml() {
    const ch = colonies.map((c, ci) => {
      const td = colTodo(c, ci),
        al = td && td.cls !== 'goal';
      return `<button class="cchip${al ? ' al ' + td.cls : ''}" data-c="${ci}" title="${esc(c.name)} : ${c.pop} moutons${al ? ' · ' + td.t.replace(/<[^>]+>/g, '') : ' · tout va bien'} (cliquer : y aller)"><i class="dot" style="background:${c.ui}"></i><b>${c.pop}</b></button>`;
    });
    const wn = loups.filter(w => !w.gone).length;
    if (tanieres.length)
      ch.push(
        `<button class="cchip${loups.some(w => !w.gone && tameable(w)) ? ' al goal' : ''}" data-c="w" title="Les loups : ${wn} (cliquer : voir la tanière)">${svg('wolf')}<b>${wn}</b></button>`
      );
    if (this.arrived && cochons.length)
      ch.push(
        `<button class="cchip${pigAlarm() ? ' al danger' : ''}" data-c="p" title="Les petits cochons (cliquer : y aller)">🐷<b>${cochons.filter(p => p.alive).length}</b></button>`
      );
    return ch.join('');
  }
}
const petitsCochons = new PetitsCochons();
const pigGroup = new THREE.Group();
scene.add(pigGroup);
const pigMarket = c => {
  for (const pg of cochons) if (pg.alive && pg.market === c && pg.mktWait > 0 && !pg.in) return pg;
  return null;
};
const pigNeed = pg => {
  const h = pg.house,
    P = PIGT[pg.t],
    left = h.prog < 1 ? Math.ceil((1 - h.prog) * P.amt - 0.01) : P.hp < 99 ? Math.ceil(P.hp - h.hp) : 0;
  return left > 0 && (pg.stock[P.need] || 0) < left ? P.need : 'laine';
};
const pigWantFrom = (c, pg) => {
  const r = pigNeed(pg);
  if (c.res[r] >= 3) return r;
  if (c.res.laine >= 3) return 'laine';
  if (r !== 'laine') return null;
  const o = ['foin', 'bois', 'pierre'].filter(k => c.res[k] >= 8).sort((a, b) => c.res[b] - c.res[a])[0];
  return o || null;
};
const houseUp = h => h.prog >= 1 && h.hp > 0;
function wolfNearPig(p, a) {
  let b = null,
    bd = Math.cos(a);
  for (const w of loups)
    if (!w.gone && !(w.flee > 0) && (w.pg || w.hunger > 0.45 || w.disg > 0)) {
      const d = w.p.dot(p);
      if (d > bd) {
        bd = d;
        b = w;
      }
    }
  return b;
}
function pigRefuge(pg) {
  if (houseUp(pg.house)) return pg.house;
  const ord = ['brique', 'bois', 'paille'];
  let best = null;
  for (const o of cochons) if (houseUp(o.house) && (!best || ord.indexOf(o.house.t) < ord.indexOf(best.t))) best = o.house;
  return best;
}
function pigCampSpot() {
  let best = null,
    bs = -1e9;
  for (let i = 0; i < 400; i++) {
    const q = Sphere.lieuAuHasard(),
      h = Planete.altitude(q);
    if (h < 0.025 || h > 0.1) continue;
    let ok = true;
    for (const k of [0, 2.1, 4.2]) {
      const r = Sphere.decaler(q, 0.05, k + 0.3, new V3()),
        hr = Planete.altitude(r);
      if (hr < 0.02 || hr > 0.12) ok = false;
    }
    if (!ok) continue;
    const dc = Math.min(...colonies.map(c => Math.acos(clamp(c.p.dot(q), -1, 1)))),
      dd = tanieres.length ? Math.min(...tanieres.map(d => Math.acos(clamp(d.p.dot(q), -1, 1)))) : 9;
    if (dc < 0.42 || dd < 0.3) continue;
    const sc =
      -Math.abs(dc - 0.65) * 2 -
      Math.abs(dd - 0.6) +
      arbres.filter(t => t.p.dot(q) > Math.cos(0.3)).length * 0.02 +
      rochers.filter(t => t.p.dot(q) > Math.cos(0.4)).length * 0.02;
    if (sc > bs) {
      bs = sc;
      best = q;
    }
  }
  return (
    best ||
    (colonies[0] && Sphere.autourDe(colonies[0].p, 1.2, q => Planete.altitude(q) > 0.03 && Planete.altitude(q) < 0.1, 300)) ||
    Sphere.lieuAuHasard()
  );
}
function spawnPigs() {
  petitsCochons.arrived = true;
  petitsCochons.gen++;
  petitsCochons.backT = 0;
  const camp = (petitsCochons.camp = petitsCochons.camp || pigCampSpot());
  ['paille', 'bois', 'brique'].forEach((t, i) => {
    const old = cochons.find(x => x.t === t),
      house = old ? old.house : { t, p: Sphere.decaler(camp, 0.05, i * 2.1 + 0.3, new V3()), prog: 0, hp: 0, ruin: false, g: null };
    const np = new Cochon({
      id: ++sid,
      name: PIGN[t] + (petitsCochons.gen > 1 ? ` ${petitsCochons.gen}` : ''),
      t,
      p: Sphere.decaler(camp, 0.015, i * 2.1, new V3()),
      head: Sphere.capAuHasard(camp),
      alive: true,
      house,
      stock: { foin: 0, bois: 0, pierre: 0, laine: 0 },
      in: null,
      inT: 0,
      tg: null,
      src: null,
      workT: 0,
      mktT: 12 + i * 14,
      market: null,
      mktWait: 0,
      wary: 0,
      flee: 0,
      moving: 0,
      trades: 0
    });
    if (old) Object.assign(old, np);
    else cochons.push(np);
    buildPigHouse(house);
  });
  onomatopee('GROIN GROIN !', camp, '#f6b3c1', 1.4);
  announce(petitsCochons.gen > 1 ? 'Une nouvelle famille de petits cochons arrive' : 'Trois petits cochons s’installent');
  ecrireAuJournal(
    `${petitsCochons.gen > 1 ? 'Une nouvelle famille de' : 'Trois'} petits cochons s'installe loin des villages : ${PIGN.paille} bâtit en paille, ${PIGN.bois} en bois, ${PIGN.brique} en brique. Ils échangent des pommes contre des matériaux… et les loups les ont vus.`,
    { ui: '#e0788e' }
  );
}
function pigTrade(c, pg, r, paid) {
  const k = c.tech.has('commerce') ? 2 : 1;
  if (!paid) c.res[r] -= 3;
  pg.stock[r] = (pg.stock[r] || 0) + 3;
  pg.trades++;
  c.res.foin += 4 * k;
  let br = 0;
  if (pg.t === 'brique' && pg.house.prog >= 1) {
    br = 3 * k;
    c.res.pierre += br;
  }
  const ci = colonies.indexOf(c);
  for (const o of moutons) if (o.col === ci && o.p.dot(pg.p) > Math.cos(0.12)) o.hunger = Math.max(0, o.hunger - 0.3);
  c.pigTrades = (c.pigTrades || 0) + 1;
  compteurs.pigTrades = (compteurs.pigTrades || 0) + 1;
  onomatopee(paid ? 'TOPE LÀ, COCHON !' : 'MARCHÉ CONCLU !', pg.p, '#ffd23f', 1);
  lancerGerbe(0, pg.p, ['#e0452f', '#ffd23f', '#6cc24a'], 10, 0.8, 1.4, 1, 0.05, 2);
  ecrireAuJournal(
    `${c.name} échange ${RESL[r]} contre des pommes${br ? ' et des briques' : ''} avec ${pg.name}${c.tech.has('commerce') ? '' : ` (${Math.min(c.pigTrades, 4)}/4 vers le Commerce)`}`,
    c
  );
}
function blessPig(pg) {
  pg.wary = 90;
  const h = pg.house,
    P = PIGT[pg.t];
  if (h.knocks) {
    h.knocks = 0;
    if (pg.in) pg.in.knocks = 0;
  }
  if (h.prog < 1) {
    h.prog = Math.min(1, h.prog + 0.2);
    if (h.prog >= 1) {
      h.hp = P.hp;
      h.ruin = false;
      ecrireAuJournal(`Votre bénédiction aide ${pg.name} à finir sa maison de ${P.n}`);
    }
  } else h.hp = Math.min(P.hp, h.hp + 1);
  buildPigHouse(h);
  onomatopee('GROIN DE JOIE !', pg.in ? pg.in.p : pg.p, '#f6b3c1', 1);
  fxPuff(pg.in ? pg.in.p : pg.p, '#ffd25a');
  ecrireAuJournal(`${pg.name} se sent protégé : il bâtit plus vite et n'ouvrira à personne`);
}
function boltPigs(p) {
  for (const pg of cochons)
    if (pg.alive && !pg.in && pg.p.dot(p) > Math.cos(0.035)) {
      ach('queldieu');
      petitsCochons.cochon(pg, 'foudroyé par son dieu… quel dieu ?');
    }
  for (const pg of cochons) {
    const h = pg.house;
    if (h.prog > 0 && h.p.dot(p) > Math.cos(0.04)) {
      if (h.t === 'brique' && h.prog >= 1) {
        onomatopeeLegere('BONG !', h.p, '#d8d2c8', 1);
        ecrireAuJournal('La brique résiste à la foudre.');
      } else {
        if (h.t === 'paille') ach('souffle');
        wreck(h, 'foudre');
      }
    }
  }
}

function eatPig(w, pg) {
  w.eatT = 4;
  w.pg = null;
  w.pgCd = 30;
  wolfFed(w);
  onomatopee('GLOUPS !', pg.p, '#ff8a6a', 1.3);
  petitsCochons.cochon(pg, `dévoré par ${w.name}${w.disg > 0 ? ' déguisé en Mère-Grand' : ''}`);
}
function unmask(w) {
  w.disg = 0;
  onomatopee('DÉMASQUÉ !', w.p, '#c9a0dc', 1.4);
  if (!colonies.length) return;
  const c = colonies.reduce((a, c) => (c.p.dot(w.p) > a.p.dot(w.p) ? c : a));
  if (c.p.dot(w.p) < Math.cos(0.9) || c.tech.has('mefiance')) return;
  if (compteurs.unmT === T) return;
  compteurs.unmT = T;
  c.disgK = (c.disgK || 0) + 1;
  ecrireAuJournal(
    `La foudre arrache le bonnet de « Mère-Grand » : c'était un loup ! ${c.name} s'en souviendra (${Math.min(c.disgK, 2)}/2 vers la méfiance)`,
    c
  );
}
function disgKill(w, s) {
  const c = colonies[s.col];
  if (!c) return;
  c.disgK = (c.disgK || 0) + 1;
  onomatopee('MÈRE-GRAND ?!', s.p, '#c9a0dc', 1.2);
  if (!c.tech.has('mefiance'))
    ecrireAuJournal(
      `${s.name} a cru voir Mère-Grand… c'était le loup (${Math.min(c.disgK, 2)}/2 avant que ${c.name} apprenne la méfiance)`,
      c
    );
}
function wreck(h, how) {
  h.hp = 0;
  h.prog = 0;
  h.ruin = true;
  buildPigHouse(h);
  compteurs.wrecks = (compteurs.wrecks || 0) + 1;
  const cl = { paille: ['#e8c65a', '#f4dc8a'], bois: ['#a8743f', '#6b4423'], brique: ['#b5483a', '#8f3a30'] }[h.t];
  for (let i = 0; i < 3; i++) lancerGerbe(0, h.p, cl, 14, 1.6, 1.6, 1.4, 0.08, 2);
  onomatopee(how === 'souffle' ? 'PFFFOUUUUU !' : how === 'enfonce' ? 'CRAAAC !' : 'FLAMBÉE !', h.p, '#ff8a6a', 1.5);
  ecrireAuJournal(
    how === 'souffle'
      ? `Le loup souffle, souffle… et la maison de paille s'envole !`
      : how === 'enfonce'
        ? 'À trois, les loups enfoncent la maison de bois !'
        : `La foudre réduit la maison de ${PIGT[h.t].n} en cendres.`,
    { ui: '#e0788e' }
  );
  for (const pg of cochons)
    if (pg.alive && pg.in === h) {
      pg.in = null;
      pg.p.copy(Sphere.decaler(h.p, 0.018, rnd(0, TAU), new V3()));
      pg.flee = 4;
      pg.outT = 0.3;
    }
}
function learnWolf(d, k, dt, w) {
  if (d.know.has(k)) return;
  d.pk[k] = (d.pk[k] || 0) + dt;
  if (Math.random() < dt * 0.3)
    onomatopeeLegere(k === 'souffle' ? 'HUMMM… ?' : k === 'enfonce' ? 'GRRR… ENSEMBLE ?' : 'IL FAUDRAIT UNE RUSE…', w.p, '#8a8f98', 2);
  if (d.pk[k] >= WLEARN[k]) {
    d.know.add(k);
    fxPuff(w.p, '#8a8f98');
    onomatopee('IDÉE DE LOUP !', w.p, '#8a8f98', 1.3);
    announce(`Les loups de ${d.name} ont appris : ${WPIG.find(x => x.k === k).n}`);
    ecrireAuJournal(
      k === 'souffle'
        ? `Les loups de ${d.name} ont découvert qu'une maison de paille, ça se souffle !`
        : k === 'enfonce'
          ? `Les loups de ${d.name} ont compris qu'à trois, une porte en bois cède !`
          : `Les loups de ${d.name} ont une idée : se déguiser en Mère-Grand pour se faire ouvrir… chez les cochons comme chez les moutons.`,
      { ui: '#8a8f98' }
    );
  }
}
function pigWolf(w, dt) {
  const d = tanieres[w.den];
  if (!d || !d.know) return false;
  if (!w.pg) {
    if (w.hunger < 0.55 || (w.pgCd = (w.pgCd || 0) - dt) > 0) return false;
    w.pgCd = 2;
    let best = null,
      bd = Math.cos(0.5);
    for (const pg of cochons)
      if (pg.alive) {
        const q = pg.in ? pg.in.p : pg.p,
          x = w.p.dot(q);
        if (x > bd && wolfCanEnter(w, q)) {
          bd = x;
          best = pg;
        }
      }
    if (!best) return false;
    w.pg = { pig: best, t: 0, at: 0 };
    if (Math.random() < 0.5) onomatopeeLegere('MIAM, DU COCHON…', w.p, '#ff8a6a', 1.5);
  }
  const g = w.pg,
    pg = g.pig;
  g.t += dt;
  w.hidden = false;
  if (!pg.alive || g.t > 45) {
    w.pg = null;
    w.pgCd = 25;
    w.done = true;
    return false;
  }
  const sp = (Horloge.faitNuit(w.p) ? 0.062 : 0.05) * 1.05;
  if (!pg.in) {
    if (!wolfCanEnter(w, pg.p)) {
      w.pg = null;
      w.pgCd = 10;
      return false;
    }
    w.job = 1;
    Animal.marcherVers(w, pg.p, sp, dt, q => Planete.estTerre(q) && wolfCanEnter(w, q));
    if (w.p.dot(pg.p) > Math.cos(0.016)) eatPig(w, pg);
    return true;
  }
  const h = pg.in;
  if (w.p.dot(h.p) < Math.cos(0.03)) {
    w.job = 1;
    Animal.marcherVers(w, h.p, sp, dt, Planete.estTerre);
    return true;
  }
  w.job = 8;
  g.at += dt;
  h.shake = Math.max(h.shake || 0, 0.3);
  const here = loups.filter(o => !o.gone && o.pg && o.pg.pig.alive && o.pg.pig.in === h && o.p.dot(h.p) > Math.cos(0.045)).length;
  if (h.t === 'paille') {
    if (d.know.has('souffle')) {
      if (!g.said) {
        g.said = 1;
        onomatopee('JE VAIS SOUFFLER !', w.p, '#ff8a6a', 1.2);
      }
      if (Math.random() < dt * 4) lancerGerbe(0, h.p, ['#e8c65a', '#f4dc8a'], 2, 1.4, 0.6, 1, 0.06, 0.5);
      h.hp -= dt * 0.3;
      if (h.hp <= 0) wreck(h, 'souffle');
    } else learnWolf(d, 'souffle', dt, w);
  } else if (h.t === 'bois') {
    if (d.know.has('enfonce') && here >= 3) {
      if (Math.random() < dt * 1.5) onomatopeeLegere('BOUM ! BOUM !', h.p, '#c98a4b', 1.5);
      h.hp -= dt * 0.2;
      if (h.hp <= 0) wreck(h, 'enfonce');
    } else if (here >= 2) learnWolf(d, 'enfonce', dt, w);
    if (here < 3 && g.at > 5 && Math.random() < dt * 0.4) {
      onomatopeeLegere(d.know.has('enfonce') ? 'À MOI LA MEUTE !' : 'AOUUUH ?', w.p, '#8a8f98', 2);
      for (const o of loups)
        if (o !== w && !o.gone && !o.pg && !(o.flee > 0) && o.den === w.den && o.p.dot(h.p) > Math.cos(0.8)) {
          o.pg = { pig: pg, t: 0, at: 0 };
          break;
        }
    }
  } else {
    if (d.know.has('deguise')) {
      if (!(w.disg > 0)) {
        w.disg = 60;
        onomatopee('UN CHÂLE, UN BONNET…', w.p, '#c9a0dc', 1.1);
      }
      g.knock = (g.knock || 0) + dt;
      if (g.knock > 3 && !g.asked) {
        g.asked = 1;
        onomatopee('TOC TOC ! C’EST MÈRE-GRAND !', h.p, '#c9a0dc', 1.3);
        h.knocks = (h.knocks || 0) + 1;
        const inside = cochons.filter(x => x.alive && x.in === h),
          fool = inside.find(x => x.wary <= 0 && (x.t === 'brique' ? h.knocks >= 3 : Math.random() < 0.6));
        if (fool) {
          fool.outT = 0.45;
          ecrireAuJournal(`${fool.name} ouvre à « Mère-Grand »… c'était le loup !`, { ui: '#c9a0dc' });
          fool.in = null;
          fool.p.copy(h.p);
          eatPig(w, fool);
        } else {
          if (h.t === 'brique' && inside.length) {
            onomatopee(h.knocks === 1 ? 'TA VOIX EST BIEN GRAVE…' : 'ET CES GRANDES OREILLES ?!', h.p, '#f6b3c1', 1.2);
            ecrireAuJournal(
              `${inside[0].name} n'ouvre pas (visite ${Math.min(h.knocks, 3)}/3). ${h.knocks >= 2 ? 'À la prochaine, il ouvrira… sauf si son dieu le rassure (Bénir).' : 'Il se méfie, pour l’instant.'}`,
              { ui: '#c9a0dc' }
            );
          } else onomatopee('TU N’ES PAS MÈRE-GRAND !', h.p, '#f6b3c1', 1.2);
          ecrireAuJournal(`On n'ouvre pas : le loup déguisé repart… vers les bergeries ?`, { ui: '#c9a0dc' });
          w.pg = null;
          w.pgCd = 40;
          w.done = true;
        }
      }
    } else {
      learnWolf(d, 'deguise', dt, w);
      if (g.at > 12 && !d.know.has('deguise') && Math.random() < dt * 0.1) {
        w.pg = null;
        w.pgCd = 20;
        w.done = true;
      }
    }
  }
  return true;
}
function pigGo(pg, q, spd, dt) {
  return Animal.marcherVers(pg, q, spd, dt, Planete.estTerre);
}
function updPig(pg, dt) {
  pg.moving = 0;
  pg.job = 0;
  if (pg.wary > 0) pg.wary -= dt;
  const h = pg.house,
    P = PIGT[pg.t],
    night = Horloge.faitNuit(pg.p);
  if (pg.in) {
    const ih = pg.in;
    pg.p.copy(ih.p);
    if (!houseUp(ih)) {
      pg.in = null;
      pg.flee = 3;
    } else {
      pg.inT += dt;
      if (ih.shake > 0 && Math.random() < dt * 0.5) onomatopeeLegere(ih.t === 'brique' ? 'MÊME PAS PEUR !' : 'BRRR…', ih.p, '#f6b3c1', 2.5);
      if (!night && pg.inT > 5 && !wolfNearPig(ih.p, 0.3)) {
        pg.in = null;
        pg.inT = 0;
        pg.outT = 0.45;
      }
      return;
    }
  }
  const w = wolfNearPig(pg.p, 0.2);
  if (w || night || pg.flee > 0) {
    if (pg.flee > 0) pg.flee -= dt;
    pg.market = null;
    pg.mktWait = 0;
    if (w || pg.flee > 0) pg.job = 4;
    const rf = pigRefuge(pg);
    if (rf) {
      if (pigGo(pg, rf.p, w ? 0.056 : 0.04, dt)) {
        pg.in = rf;
        pg.inT = 0;
        pg.doorT = 0.45;
        onomatopeeLegere('CLAC !', rf.p, '#8b5a2b', 2);
        if (w) onomatopee(rf === h ? 'VITE, À LA MAISON !' : `CHEZ ${PIGN[rf.t].toUpperCase()} !`, rf.p, '#f6b3c1', 0.9);
      }
    } else if (w) {
      const v = pg.p.clone().sub(w.p);
      v.addScaledVector(pg.p, -pg.p.dot(v));
      if (v.lengthSq() < 1e-9) v.copy(pg.head);
      v.normalize();
      pigGo(pg, pg.p.clone().multiplyScalar(Math.cos(0.15)).addScaledVector(v, Math.sin(0.15)).normalize(), 0.056, dt);
      if (Math.random() < dt * 0.5) onomatopeeLegere('AU SECOURS !', pg.p, '#f6b3c1', 2);
    } else if (h.prog > 0) pigGo(pg, h.p, 0.03, dt);
    return;
  }
  if (pg.market) {
    const c = pg.market;
    if (pg.mktWait > 0) {
      if (pigGo(pg, pg.mktP, 0.035, dt) || pg.p.dot(pg.mktP) > Math.cos(0.015)) {
        pg.job = 10;
        pg.mktWait -= dt;
        if (!pg.called) {
          pg.called = 1;
          onomatopee(`POMMES ! CONTRE ${RESL[pigWantFrom(c, pg) || pigNeed(pg)].toUpperCase()} ?`, pg.p, '#e0452f', 1);
        }
        if (c.tech.has('commerce') && !pg.auto) {
          const r = pigWantFrom(c, pg);
          if (r) {
            pg.auto = 1;
            pigTrade(c, pg, r, false);
          }
        }
      }
    } else {
      pg.market = null;
      pg.mktT = rnd(35, 60) / (c.tech.has('commerce') ? 1.6 : 1);
    }
    return;
  }
  if ((pg.mktT -= dt) <= 0 && colonies.length) {
    const live = colonies.filter(c => c.pop > 0);
    if (live.length) {
      const c = live.reduce((a, c) => (c.p.dot(pg.p) > a.p.dot(pg.p) ? c : a)),
        dd = protR(c) + 0.035;
      pg.market = c;
      pg.mktWait = 22;
      pg.called = 0;
      pg.auto = 0;
      pg.mktP = c.p.clone().multiplyScalar(Math.cos(dd)).addScaledVector(tangentTo(c.p, pg.p), Math.sin(dd)).normalize();
      if (!Planete.estTerre(pg.mktP))
        pg.mktP = Sphere.autourDe(c.p, dd + 0.03, q => Planete.estTerre(q) && q.dot(c.p) < Math.cos(dd - 0.01), 20) || c.p.clone();
      if ((c.pigTrades || 0) < 4)
        ecrireAuJournal(`${pg.name} part vendre ses pommes à ${c.name} : il veut ${RESL[pigWantFrom(c, pg) || pigNeed(pg)]}`, c);
      return;
    } else pg.mktT = 20;
  }
  const busy = (h.prog < 1 || (P.hp < 99 && h.hp < P.hp)) && pg.stock[P.need] >= 1;
  if (busy) {
    if (pigGo(pg, h.p, 0.035, dt) || pg.p.dot(h.p) > Math.cos(0.02)) {
      pg.job = 9;
      pg.workT += dt;
      if (Math.random() < dt * 2) lancerGerbe(0, h.p, ['#d8c9a8'], 1, 0.3, 0.6, 0.6, 0.06, 1);
      if (pg.workT > 1.4) {
        pg.workT = 0;
        pg.stock[P.need]--;
        if (h.prog < 1) {
          const v0 = Math.floor(h.prog * 4);
          h.prog = Math.min(1, h.prog + 1 / P.amt);
          if (h.prog >= 0.999) {
            h.prog = 1;
            h.hp = P.hp;
            h.ruin = false;
            onomatopee('TERMINÉ !', h.p, '#ffd23f', 1);
            ecrireAuJournal(`${pg.name} achève sa maison de ${P.n}`, { ui: '#e0788e' });
            buildPigHouse(h);
          } else if (Math.floor(h.prog * 4) !== v0 || h.ruin) {
            h.ruin = false;
            buildPigHouse(h);
          }
        } else h.hp = Math.min(P.hp, h.hp + 1);
      }
    }
    return;
  }
  if (h.prog < 1 || (P.hp < 99 && h.hp < P.hp)) {
    const list = pg.t === 'paille' ? herbes : pg.t === 'bois' ? arbres : rochers;
    if (!pg.src || (pg.t === 'paille' ? pg.src.amount < 0.3 : pg.src.amt < 0.6) || !list.includes(pg.src))
      pg.src = Sphere.plusProche(list, h.p, 0.4, o => (pg.t === 'paille' ? o.amount > 0.5 && !o.wheat : o.amt >= 1 && !(o.fire > 0)));
    if (pg.src) {
      if (pigGo(pg, pg.src.p, 0.035, dt) || pg.p.dot(pg.src.p) > Math.cos(0.02)) {
        pg.job = 7;
        pg.workT += dt;
        if (pg.workT > 3) {
          pg.workT = 0;
          pg.stock[P.need]++;
          if (pg.t === 'paille') pg.src.amount -= 0.3;
          else pg.src.amt -= 0.35;
          pg.src = null;
        }
      }
      return;
    }
  }
  if (!pg.tg || pigGo(pg, pg.tg, 0.025, dt)) pg.tg = Sphere.autourDe(h.p, 0.06, Planete.estTerre, 8);
}
const _hc = { paille: ['#e8c65a', '#d4a93a'], bois: ['#a8743f', '#6b4423'], brique: ['#b5483a', '#7a2e26'] };
function buildPigHouse(h) {
  if (h.g) pigGroup.remove(h.g);
  const g = new THREE.Group(),
    [wc, rc] = _hc[h.t];
  if (h.prog <= 0) {
    if (h.ruin)
      for (let i = 0; i < 6; i++) {
        const m = Forme.contour(
          part(Forme.boite(0.16, 0.03, 0.06), i % 2 ? wc : rc, Math.cos(i * 1.7) * 0.22, 0.02, Math.sin(i * 1.7) * 0.22),
          1.1
        );
        m.rotation.y = i;
        g.add(m);
      }
    else
      for (let i = 0; i < 4; i++)
        g.add(
          Forme.contour(
            part(Forme.cylindre(0.015, 0.015, 0.14, 5), '#8b5a2b', Math.cos(i * 1.57 + 0.78) * 0.2, 0.07, Math.sin(i * 1.57 + 0.78) * 0.2),
            1.15
          )
        );
  } else {
    const k = h.prog >= 1 ? 1 : 0.25 + 0.75 * h.prog,
      b = new THREE.Group();
    if (h.t === 'paille') {
      b.add(Forme.contour(part(Forme.cylindre(0.2, 0.24, 0.22, 12), wc, 0, 0.11, 0), 1.06));
      b.add(Forme.contour(part(Forme.cone(0.3, 0.32, 12), rc, 0, 0.38, 0), 1.06));
    } else if (h.t === 'bois') {
      b.add(Forme.contour(part(Forme.boite(0.38, 0.26, 0.32), wc, 0, 0.13, 0), 1.05));
      const r = Forme.contour(part(Forme.cone(0.33, 0.24, 4), rc, 0, 0.38, 0), 1.06);
      r.rotation.y = Math.PI / 4;
      b.add(r);
      for (let i = -1; i <= 1; i++) b.add(part(Forme.boite(0.39, 0.015, 0.33), '#6b4423', 0, 0.13 + i * 0.07, 0));
    } else {
      b.add(Forme.contour(part(Forme.boite(0.4, 0.28, 0.34), wc, 0, 0.14, 0), 1.05));
      const r = Forme.contour(part(Forme.cone(0.34, 0.24, 4), rc, 0, 0.4, 0), 1.06);
      r.rotation.y = Math.PI / 4;
      b.add(r);
      b.add(Forme.contour(part(Forme.boite(0.06, 0.16, 0.06), '#8f3a30', 0.1, 0.44, 0), 1.1));
    }
    b.add(part(Forme.boite(0.08, 0.13, 0.03), '#4a2f18', 0, 0.07, h.t === 'paille' ? 0.22 : h.t === 'bois' ? 0.17 : 0.18));
    b.scale.set(1, k, 1);
    g.add(b);
    if (h.prog < 1)
      for (let i = 0; i < 4; i++)
        g.add(
          Forme.contour(
            part(Forme.cylindre(0.012, 0.012, 0.5, 5), '#8b5a2b', Math.cos(i * 1.57 + 0.78) * 0.25, 0.25, Math.sin(i * 1.57 + 0.78) * 0.25),
            1.15
          )
        );
  }
  place(g, h.p);
  g.scale.multiplyScalar(1.35);
  pigGroup.add(g);
  h.g = g;
}
function pigState(pg) {
  if (!pg.alive) return 'mangé';
  if (pg.in) return pg.in === pg.house ? 'à l’abri' : `chez ${PIGN[pg.in.t]}`;
  if (pg.flee > 0 || wolfNearPig(pg.p, 0.2)) return 'fuit !';
  if (pg.market) return `marché : ${pg.market.name}`;
  const h = pg.house;
  if (h.prog < 1) return h.ruin || !h.prog ? 'rebâtit' : 'bâtit';
  return 'tranquille';
}
const pigAlarm = () => cochons.some(pg => pg.alive && (pg.job === 4 || (pg.house.knocks > 0 && cochons.some(x => x.in === pg.house))));

function pigHtml() {
  if (!petitsCochons.arrived || !cochons.length) return '';
  return `<div class="col panel pigs${pigAlarm() ? '' : ' calm'}" data-c="p" role="group" aria-label="Les petits cochons"><span class="nm"><i class="dot" style="background:#f6b3c1"></i>Les petits cochons</span><div class="pgl">${cochons
    .map(pg => {
      const h = pg.house,
        P = PIGT[pg.t],
        v = h.prog >= 1 ? Math.min(1, h.hp / Math.min(P.hp, 10)) : h.prog;
      return `<span class="pg${pg.alive ? '' : ' dead'}" style="--cap:#${CAPC[pg.t].getHexString()}" title="${esc(`${pg.name}, maison de ${P.n} : ${h.prog >= 1 ? (P.hp >= 99 ? 'solide' : `solidité ${Math.ceil(h.hp)}/${P.hp}`) : `construite à ${Math.round(h.prog * 100)} %`}. Veut ${RESL[pigNeed(pg)]}.`)}"><b>${esc(pg.name)}</b> <small>${esc(pigState(pg))}</small><i><u style="width:${Math.round(v * 100)}%;background:${_hc[pg.t][0]}"></u></i></span>`;
    })
    .join('')}</div></div>`;
}
function checkProphet() {
  if (prophete && (!prophete.alive || (prophete.grace || 0) < 2)) {
    if (prophete.alive) {
      prophete.prophet = false;
      ecrireAuJournal(`${prophete.name} a perdu votre faveur : il ne prêche plus`, colonies[prophete.col]);
      onomatopee('HÉRÉTIQUE !', prophete.p, '#c3c8d2', 1);
    }
    prophete = null;
  }
  if (prophete) return;
  let best = null;
  for (const s of moutons) if (s.alive && s.grow >= 1 && (s.grace || 0) >= 5 && (!best || s.grace > best.grace)) best = s;
  if (!best) return;
  prophete = best;
  best.prophet = true;
  preachT = 4;
  fxBeam(best.p);
  onomatopee('ÉCOUTEZ-LE !', best.p, '#ffe9a0', 1.3);
  ecrireAuJournal(
    `${best.name} a tant reçu votre grâce qu'il se met à prêcher : prophète de ${colonies[best.col].name}`,
    colonies[best.col]
  );
  announce(`${best.name} devient prophète de ${colonies[best.col].name}`);
}
function apply(id, p) {
  if (allowed && !allowed.includes(id)) return;
  const m0 = foi;
  achGesture(id);
  applyPow(id, p);
  if (foi < m0) {
    const d = foi;
    foi = m0;
    compteurs.spent += m0 - d;
    gainFaith(d - m0);
  }
}
function applyPow(id, p) {
  const t = TOOLS.find(x => x.id === id);
  if (!t) return;
  if (id === 'prophet') {
    let best = null,
      bd = Math.cos(0.06);
    for (const s of moutons)
      if (s.alive && s.p.dot(p) > bd) {
        bd = s.p.dot(p);
        best = s;
      }
    if (!best) {
      ecrireAuJournal('Cliquez directement sur un mouton pour en faire un prophète.');
      return;
    }
    if (best === prophete) {
      ecrireAuJournal(`${best.name} est déjà votre prophète.`);
      return;
    }
    if (foi < t.c) {
      ecrireAuJournal('Pas assez de foi.');
      $('faith').classList.remove('low');
      void $('faith').offsetWidth;
      $('faith').classList.add('low');
      return;
    }
    if (prophete) {
      prophete.prophet = false;
      ecrireAuJournal(`${prophete.name} n'est plus prophète`, colonies[prophete.col]);
    }
    prophete = best;
    best.prophet = true;
    preachT = 4;
    foi -= t.c;
    choisi = best;
    uiTick();
    fxBeam(best.p);
    onomatopee('ÉCOUTEZ-LE !', best.p, '#ffe9a0', 1.3);
    ecrireAuJournal(`${best.name} devient le prophète de ${colonies[best.col].name}`, colonies[best.col]);
    return;
  }
  const gR = gestTool(id) && gestR ? gestR : t.quick || t.r,
    tc = gestCost(t, gR);
  if (foi < tc) {
    ecrireAuJournal('Pas assez de foi.');
    $('faith').classList.remove('low');
    void $('faith').offsetWidth;
    $('faith').classList.add('low');
    return;
  }
  if (id === 'bless' && gR < R_SNAP) {
    const e = snapP(p, gR);
    if (e) p = e.p.clone();
  }
  const cr = Math.cos(gR),
    kk = killK(gR);
  if (id === 'bless') {
    let n = 0,
      nw = 0;
    const hit = [];
    for (const s of moutons)
      if (s.p.dot(p) > cr) {
        signal(s, 1.5, true);
        n++;
        hit.push(s);
        s.grace = (s.grace || 0) + 1;
      }
    let tw = null;
    for (const w of loups)
      if (w.p.dot(p) > cr) {
        signal(w, 1.5);
        nw++;
        hit.push(w);
        if (!tw || w.p.dot(p) > tw.p.dot(p)) tw = w;
      }
    if (tw) tameBless(tw);
    if (loups.some(w => w.disg > 0 && w.p.dot(p) > cr)) ach('benirMG');
    for (const d of chiens) if (!d.gone && d.p.dot(p) > cr) dogBless(d);
    let nb = 0;
    for (const b of lapins)
      if (b.alive && b.p.dot(p) > cr) {
        b.fert = 40;
        b.hunger = 0;
        b.glowT = 2;
        nb++;
      }
    for (const pg of cochons) if (pg.alive && (pg.in ? pg.in.p : pg.p).dot(p) > cr) blessPig(pg);
    faunaBless(p, cr);
    loveBless(p, cr);
    if (nb) natAdd('vie', Math.min(0.15, nb * 0.03));
    if (nb >= 5) ach('lapins');
    ach('debut');
    if (n) natAdd('col', -0.012 * Math.min(n, 6));
    compteurs.blessN++;
    if (hit.some(s => !s.wolf && s.job === 1)) compteurs.grazeBless = (compteurs.grazeBless || 0) + 1;
    fxBeam(p);
    onomatopee('TADAAA !', p, '#ffd23f', 1.3);
    foi -= tc;
    const top = lesson(p, hit, true, n, nw);
    checkProphet();
    envBless(p);
    ecrireAuJournal(`Bénédiction : ${plural(n, 'mouton')}${nw ? ` et ${plural(nw, 'loup')}` : ''}${top ? ` · surtout « ${top} »` : ''}`);
  } else if (id === 'bolt') {
    let k = 0,
      n = 0,
      nw = 0;
    const spare = lovePunish(p, cr);
    for (const s of moutons)
      if (s.alive && !spare.has(s) && s.p.dot(p) > Math.cos(0.035 * kk)) {
        if (s === prophete) ach('prophete');
        kill(s, 'foudre');
        k++;
      }
    if (k) ach('oups');
    for (const w of loups)
      if (!w.gone && !spare.has(w) && w.p.dot(p) > Math.cos(0.06 * kk)) {
        if (w.disg > 0) unmask(w);
        killWolf(w, 'foudre');
      }
    for (const w of loups)
      if (!w.gone && w.disg > 0 && w.p.dot(p) > Math.cos(0.12)) {
        unmask(w);
        w.flee = 6;
        w.pg = null;
      }
    {
      let kr = 0;
      for (const b of lapins)
        if (b.alive && b.p.dot(p) > Math.cos(0.06 * kk)) {
          b.alive = false;
          kr++;
        }
      if (kr >= 3) ach('civet');
    }
    boltPigs(p);
    faunaBolt(p);
    for (const d of chiens)
      if (!d.gone) {
        const k = d.p.dot(p);
        if (k > Math.cos(0.05 * kk)) {
          ach('mauvais');
          dogDie(d, 'foudre divine');
        } else if (k > cr) {
          d.loyal -= 0.4;
          d.glow = -1;
          if (d.loyal <= 0) dogRevert(d);
        }
      }
    const hit = [];
    for (const s of moutons)
      if (s.alive && s.p.dot(p) > cr) {
        signal(s, -1.2, true);
        n++;
        hit.push(s);
        s.grace = (s.grace || 0) - 2;
      }
    compteurs.boltN = (compteurs.boltN || 0) + 1;
    for (const w of loups)
      if (!w.gone && w.p.dot(p) > cr) {
        signal(w, -1.2);
        nw++;
        hit.push(w);
      }
    lesson(p, hit, false, n, nw);
    natAdd('col', Math.min(0.3, n * 0.03 + k * 0.1));
    for (const s of hit) if (!s.wolf && colonies[s.col] && s.Q) colonies[s.col].wrath = (colonies[s.col].wrath || 0) + 0.1;
    checkProphet();
    envBolt(p);
    moutons = moutons.filter(s => s.alive);
    loups = loups.filter(w => !w.gone);
    fxBolt(p);
    onomatopee('BRAOUM !', p, '#fff27a', 1.5);
    foi -= tc;
    ecrireAuJournal(
      `Foudre : ${plural(n, 'mouton')} témoin${n > 1 ? 's' : ''}${nw ? `, ${plural(nw, 'loup')}` : ''}${k ? `, ${plural(k, 'mort')}` : ''}`
    );
  } else if (id === 'bait') {
    if (baits.length >= 3) {
      const o = baits.shift();
      scene.remove(o.m);
    }
    const m = Forme.contour(new THREE.Mesh(baitGeo, Forme.matiereBD({ vertexColors: true, emissive: '#5a4200' })), 1.15),
      g = new THREE.Group();
    g.add(m);
    place(g, p, 0.05);
    scene.add(g);
    baits.push({ p: p.clone(), t: 30, bites: 5, m: g, k: m });
    foi -= t.c;
    onomatopee('TING !', p, '#ffd23f');
  } else if (id === 'decoy') {
    if (decoys.length >= 2) {
      const o = decoys.shift();
      scene.remove(o.m);
    }
    if (!Planete.estTerre(p)) {
      ecrireAuJournal('Le leurre doit apparaître sur la terre ferme.');
      return;
    }
    const m = Forme.contour(new THREE.Mesh(wolfGeo, decoyMat), 1.06);
    m.matrixAutoUpdate = false;
    scene.add(m);
    decoys.push({
      p: p.clone(),
      head: Sphere.capAuHasard(p),
      t: 18,
      fake: true,
      name: 'un leurre',
      flee: 0,
      gone: false,
      st: 0,
      act: 0,
      hp: 1,
      m
    });
    foi -= t.c;
    fxPuff(p, '#b9a0ff');
    onomatopee('POUF !', p, '#d9ccff');
  } else if (id === 'rain') {
    const st = makeStorm(p, { water: 1, hold: 20, god: true, life: 45, v: new V3() });
    compteurs.rain = (compteurs.rain || 0) + 1;
    foi -= t.c;
    const sn = ecosysteme.si === 3 && ecosysteme.f > 0.08;
    onomatopee(Planete.altitude(p) < 0 ? 'PLOUF… (sur la mer)' : sn ? 'FLOCONS !' : 'PLIC PLOC !', p, '#9fd0ff', 1.1);
    ecrireAuJournal(
      Planete.altitude(p) < 0
        ? 'Il pleut sur la mer : le nuage se recharge.'
        : sn
          ? 'Il neige : la neige fondra au printemps.'
          : 'Une bonne pluie : l’herbe et les arbres en profitent.'
    );
  } else if (id === 'hay') {
    let best = null,
      bd = Math.cos(0.3);
    for (const c of colonies)
      if (c.p.dot(p) > bd) {
        bd = c.p.dot(p);
        best = c;
      }
    if (!best) {
      ecrireAuJournal('Visez une bergerie pour remplir son râtelier.');
      return;
    }
    best.res.foin += 10;
    best.fedT = T;
    compteurs.hay = (compteurs.hay || 0) + 1;
    foi -= t.c;
    const q = best.manger || best.p;
    fxBeam(q, '#ffe08a');
    lancerGerbe(0, q, ['#f0d26a', '#e2b84a', '#fff1b0'], 14, 1, 1.8, 1.2, 0.07, 2.5);
    onomatopee('FOURRAGE !', q, '#ffd23f', 1.1);
    ecrireAuJournal(`Le râtelier de ${best.name} déborde de foin`, best);
  } else if (id === 'grass') {
    let made = 0;
    for (const g of herbes)
      if (g.p.dot(p) > Math.cos(0.07)) {
        if (g.amount < 0.9 || g.hp < 0.95) made++;
        g.amount = 1;
        g.hp = 1;
        g.low = 0;
        g.wet = Math.max(g.wet, 20);
      }
    if (herbes.length > MAXG - 4) {
      const far = herbes
        .filter(g => g.p.dot(p) < Math.cos(0.4))
        .sort((a, b) => a.amount + a.hp - (b.amount + b.hp))
        .slice(0, herbes.length - (MAXG - 4));
      for (const g of far) g.dead = true;
      herbes = herbes.filter(g => !g.dead);
    }
    for (let i = 0; i < 4; i++) {
      const q = Sphere.autourDe(p, 0.05, q => Planete.convientALHerbe(q) && !herbes.some(o => o.p.dot(q) > Math.cos(0.02)), 14);
      if (q && teintesDeNuit.herbe(q, 1)) made++;
    }
    if (!made) {
      ecrireAuJournal(
        Planete.convientALHerbe(p)
          ? "L'herbe est déjà drue ici."
          : "Rien ne pousse ici : visez la terre ferme (ni l'eau, ni les sommets, ni le champ)."
      );
      return;
    }
    compteurs.grassUses++;
    foi -= t.c;
    fxPuff(p, '#9be07a');
    onomatopee('POP !', p, '#9be07a');
  } else if (terraform(p, id === 'raise' ? 0.035 : -0.035)) {
    foi -= t.c;
    fxPuff(p, '#c9b48a');
    onomatopee(id === 'raise' ? 'BROUMM !' : 'CRAC !', p, '#f0c27a');
    if (id === 'raise')
      for (let k = 0; k < 2; k++) {
        const q = Sphere.autourDe(p, 0.1, okRock, 12);
        if (q && Math.random() < 0.55 && !rochers.some(r => r.p.dot(q) > Math.cos(0.04))) addRes(rochers, MAXR, q, 3);
      }
  }
}
