function pickDesert() {
  for (let i = 0; i < 3000; i++) {
    const p = Sphere.lieuAuHasard(),
      h = Planete.altitude(p);
    if (h < 0.02 || h > 0.09 || Math.abs(p.y) > 0.7) continue;
    if (relief.L.some(m => m.c.dot(p) > Math.cos(0.72)) || ruisseaux.P.some(o => o.p.dot(p) > Math.cos(i < 1500 ? 0.3 : 0.12))) continue;
    if (colonies.some(c => c.p.dot(p) > Math.cos(0.95)) || tanieres.some(d => d.p.dot(p) > Math.cos(0.55))) continue;
    let ok = 0;
    for (let k = 0; k < 8; k++) if (Planete.altitude(Sphere.decaler(p, 0.2, (k / 8) * TAU, _q)) > NIVEAU_DES_TERRES) ok++;
    if (ok >= 6) return p;
  }
  return null;
}
function setDesert(p, r = 0.3) {
  biomes.des = p ? { p: p.clone(), r, cr: Math.cos(r) } : null;
  refresh();
  buildDesert();
}
var CACTI = [];
function buildDesert() {
  let ci = 0;
  const D = biomes.des;
  CACTI = [];
  if (D)
    for (let i = 0; i < 300 && ci < MAXCA; i++) {
      const q = Sphere.decaler(D.p, Math.sqrt(Math.random()) * D.r * 0.9, rnd(0, TAU), new V3()),
        h = Planete.altitude(q);
      if (h <= 0.01 || h > 0.13) continue;
      const sc = rnd(0.9, 1.5);
      upright(q, R * (1 + h), sc, sc * rnd(0.8, 1.25), sc, rnd(0, TAU));
      cactMesh.setMatrixAt(ci++, m4);
      CACTI.push({ p: q, r: (0.075 * sc) / R });
    }
  cactMesh.count = ci;
  cactMesh.instanceMatrix.needsUpdate = true;
}
function aurora(p) {
  if (biomes.aurT > 0) return false;
  biomes.aurT = 30;
  natAdd('col', -0.08);
  for (const c of colonies) if (c.wrath) c.wrath = Math.max(0, c.wrath - 0.2);
  for (let i = 0; i < 5; i++)
    setTimeout(() => lancerGerbe(0, p, ['#6dffb0', '#9a7bff', '#5ff0ff', '#c8ffde'], 12, 1.6, 3.2, 2.6, 0.09, -0.5), i * 220);
  onomatopee('AURORE BORÉALE !', p, '#8dffc8', 1.4);
  ecrireAuJournal('Une aurore boréale danse sur la banquise : les moutons qui lèvent les yeux s’apaisent (Colère −)');
  return true;
}
function oasis(p) {
  if (zones.filter(z => z.k === 'oasis').length >= 3) {
    ecrireAuJournal('Le désert ne porte pas plus de trois oasis à la fois.');
    return false;
  }
  mkZone('oasis', p, 0.09, 150, 6);
  natAdd('eau', 0.04);
  rainOn(p, 0.1, false);
  let g = 0;
  for (let i = 0; i < 4; i++) {
    const q = Sphere.autourDe(p, 0.07, q => Planete.convientALHerbe(q) && !herbes.some(o => o.p.dot(q) > Math.cos(0.025)), 12);
    if (q && teintesDeNuit.herbe(q, 0.9)) g++;
  }
  {
    const q = Sphere.autourDe(
      p,
      0.05,
      q => Planete.altitude(q) > 0.02 && Planete.altitude(q) < 0.12 && !arbres.some(o => o.p.dot(q) > Math.cos(0.028)),
      12
    );
    if (q) {
      addRes(arbres, MAXT, q, 0.15);
      arbres[arbres.length - 1].sap = true;
    }
  }
  lancerGerbe(0, p, ['#43c0d0', '#9be07a', '#ffffff'], 18, 0.8, 1.8, 1.4, 0.05, 1.5);
  onomatopee('OASIS !', p, '#43c0d0', 1.3);
  ecrireAuJournal('Une oasis jaillit dans le désert : de l’eau et de l’herbe pour 2 min 30… qui tiendront tant que des arbres y poussent');
  compteurs.oasisN = (compteurs.oasisN || 0) + 1;
  return true;
}
function vitrify(p) {
  let n = 0;
  for (let i = 0; i < 2; i++) {
    const q = Sphere.autourDe(p, 0.04, q => Planete.altitude(q) > NIVEAU_DES_TERRES, 10);
    if (q && rochers.length < MAXR) {
      addRes(rochers, MAXR, q, rnd(1.5, 2.5));
      n++;
    }
  }
  natAdd('sol', 0.04);
  for (let i = 0; i < 2; i++) lancerGerbe(0, p, ['#bfe9ff', '#ffffff', '#f3d48a'], 12, 1.2, 1.4, 1.2, 0.06, 2.5);
  onomatopee('VITRIFIÉ !', p, '#bfe9ff', 1.3);
  ecrireAuJournal(n ? 'La foudre vitrifie le sable : des dalles de verre, à tailler comme de la pierre' : 'La foudre vitrifie le sable');
  return true;
}
/* Corbeaux : ils nichent dans les arbres, pillent les champs ; bénis, ils sèment */
const arbK = () => (enContemplation() ? TAILLES.tree : 1); /* arbres plus hauts en Contemplation */

const roostOk = t => !!t && t.amt >= 1.5 && !(t.fire > 0) && !t.sap && !t.dead && !t.burnt;
function makeCrow(t, high) {
  if (corbeaux.length >= MAXCR || !t) return null;
  const k = new Corbeau({
    id: ++sid,
    p: t.p.clone(),
    head: Sphere.capAuHasard(t.p),
    alt: Dessin.cime(t),
    st: 'roost',
    tree: t,
    tg: null,
    food: null,
    hunger: rnd(0, 0.4),
    fed: 0,
    scare: 0,
    peckT: 0,
    hopT: rnd(5, 20),
    glow: 0,
    orphan: 0,
    moving: 0
  });
  if (high) {
    k.st = 'fly';
    k.alt = 2.5;
    k.p = Sphere.decaler(t.p, 0.35, rnd(0, TAU), new V3());
    k.head = tangentTo(k.p, t.p);
  }
  k.kind = 'crow';
  k.name = nameFor(CROWN, k.id);
  corbeaux.push(k);
  return k;
}
function crowFood(k) {
  const t = Sphere.plusProche(arbres, k.p, 1.4, t => t.bloom > 3 && t.amt >= 1 && !(t.fire > 0));
  if (t) return { t, p: t.p };
  let best = null,
    bd = Math.cos(1.1);
  for (const c of colonies) {
    const f = c.field;
    if (f && f.sown && f.g > 0.12 && f.p.dot(k.p) > bd) {
      bd = f.p.dot(k.p);
      best = { c, p: f.p };
    }
  }
  if (best) return best;
  const g = Sphere.plusProche(herbes, k.p, 0.8, g => g.wheat && g.amount > 0.25);
  if (g) return { g, p: g.p };
  bd = Math.cos(1.1);
  for (const c of colonies)
    if (c.res.foin > 12 && c.p.dot(k.p) > bd) {
      bd = c.p.dot(k.p);
      best = { v: c, p: c.p };
    }
  return best;
}
const crowFoodOk = f =>
  f.t
    ? f.t.bloom > 0 && f.t.amt >= 1 && !(f.t.fire > 0)
    : f.c
      ? !!(f.c.field && f.c.field.sown && f.c.field.g > 0.05)
      : f.g
        ? !(f.g.dead || f.g.amount < 0.05)
        : f.v
          ? f.v.res.foin > 8
          : false;
class FauneSauvage {
  crow = 1;
  beav = 1;

  corbeau(k, dt) {
    k.hunger = Math.min(1, k.hunger + (dt / 80) * this.crow);
    k.moving = 0;
    if (k.fed > 0) k.fed -= dt;
    if (k.scare > 0) k.scare -= dt;
    if (k.glow > 0) k.glow -= dt;
    if (!roostOk(k.tree) || !arbres.includes(k.tree)) {
      k.tree = Sphere.plusProche(arbres, k.p, 1.4, roostOk);
      if (!k.tree) {
        k.orphan += dt;
        if (k.orphan > 25) k.dead = true;
        k.st = 'fly';
        k.alt = Math.min(2, k.alt + dt);
        if (!k.tg || Animal.marcherVers(k, k.tg, 0.12, dt, () => true)) k.tg = Sphere.decaler(k.p, 0.4, rnd(0, TAU), new V3());
        return;
      }
    }
    k.orphan = 0;
    if (k.st === 'peck' && k.food) {
      const f = k.food;
      if (k.scare > 0 || k.hunger < 0.08 || (k.fed > 0 && !f.t) || !crowFoodOk(f)) {
        k.food = null;
        k.st = 'fly';
      } else {
        k.alt += ((f.t ? Dessin.cime(f.t) : 0) - k.alt) * Math.min(1, dt * 4);
        k.peckT += dt;
        k.hunger = Math.max(0, k.hunger - dt * (f.t ? 0.07 : 0.05));
        const caw = (pr, txt = 'CROA !') => {
          if (Math.random() < dt * pr) {
            onomatopeeLegere(txt, k.p, '#55556a', 2.2);
            k.caw = 0.7;
          }
        };
        if (f.t) {
          caw(0.15, 'MIAM !');
          f.t.shk = 0.3;
          if (Math.random() < dt * 0.03) crowSeed(f.t.p);
          compteurs.crowFruit = (compteurs.crowFruit || 0) + dt;
        } else if (f.c) {
          const c = f.c,
            fl = c.field;
          fl.g = Math.max(0, fl.g - 0.009 * dt * this.crow);
          fl.stock = Math.max(0, (fl.stock || 0) - 0.05 * dt * this.crow);
          compteurs.crowPeck = (compteurs.crowPeck || 0) + dt;
          if (!compteurs.crowTip) {
            compteurs.crowTip = 1;
            ecrireAuJournal(
              `Des corbeaux pillent le champ de ${c.name} ! Bénissez-les pour les rassasier, foudroyez-les pour les chasser, bénissez un arbre pour les attirer ailleurs… ou laissez les moutons apprendre à les effrayer.`,
              c
            );
          }
          caw(0.3);
          crowGuard(k, c, fl.p, 0.07, this.crow === 1);
        } else if (f.v) {
          const c = f.v;
          c.res.foin = Math.max(0, c.res.foin - 0.025 * dt);
          compteurs.crowHay = (compteurs.crowHay || 0) + dt;
          if (!compteurs.crowTip2) {
            compteurs.crowTip2 = 1;
            ecrireAuJournal(
              `Des corbeaux picorent le foin de ${c.name} ! Une sentinelle ou un chien les chasse ; un arbre béni les attire ailleurs.`,
              c
            );
          }
          caw(0.3);
          if (!crowGuard(k, c, c.p, 0.1, false) && Math.random() < dt * 0.04) crowGuard(k, c, c.p, 0.12, true);
        } else {
          f.g.amount = Math.max(0, f.g.amount - 0.03 * dt);
          caw(0.2);
        }
        return;
      }
    }
    if (k.scare > 0 && k.st !== 'roost') {
      if (crowFly(k, k.tree.p, dt, 0.2)) k.st = 'roost';
      return;
    }
    if (k.food && !crowFoodOk(k.food)) k.food = null;
    if (!(k.scare > 0) && k.hunger > 0.5 && !(k.fed > 0) && (k.food || (k.food = crowFood(k)))) {
      if (!k.tg || k.tgFor !== k.food) {
        k.tg = k.food.t ? k.food.p.clone() : Sphere.decaler(k.food.p, k.food.v ? rnd(0.04, 0.08) : rnd(0, 0.035), rnd(0, TAU), new V3());
        k.tgFor = k.food;
      }
      if (crowFly(k, k.tg, dt)) {
        k.st = 'peck';
        k.peckT = 0;
      }
      return;
    }
    if (k.st !== 'roost') {
      if (crowFly(k, k.tree.p, dt)) {
        k.st = 'roost';
        if (k.seed) {
          k.seed = 0;
          crowSeed(k.p);
        }
      }
      return;
    }
    k.alt += (Dessin.cime(k.tree) - k.alt) * Math.min(1, dt * 4);
    if (Math.random() < dt / 25) {
      k.caw = 0.7;
      onomatopeeLegere('CROA !', k.p, '#55556a', 2.8);
    }
    if (k.fed > 0) k.hunger = Math.min(k.hunger, 0.3);
    if ((k.hopT -= dt) <= 0) {
      k.hopT = k.fed > 0 ? rnd(6, 10) : rnd(15, 40);
      const t = Sphere.plusProche(arbres, Sphere.decaler(k.p, rnd(0.08, 0.3), rnd(0, TAU), new V3()), 0.2, t => roostOk(t) && t !== k.tree);
      if (t) {
        k.tree = t;
        k.st = 'fly';
        if (k.fed > 0) k.seed = 1;
      } else if (k.fed > 0) crowSeed(k.p);
    }
  }
}
const fauneSauvage = new FauneSauvage(); // réglages de chapitre (1 = normal)
function crowGuard(k, c, at, r, any) {
  const ci = colonies.indexOf(c),
    gd =
      moutons.find(s => s.alive && s.col === ci && (any || s.job === 11) && s.p.dot(at) > Math.cos(r)) ||
      chiens.find(d => !d.gone && d.p.dot(at) > Math.cos(0.1));
  if (gd && k.peckT > 0.6) {
    scareCrows(at, 0.14, 20);
    if (T - (c.crowKT || -99) > 12) {
      c.crowKT = T;
      c.crowK = (c.crowK || 0) + 1;
    }
    onomatopee('OUSTE !', at, '#ffffff', 1);
    return true;
  }
  if (c.tech.has('epouv') && k.peckT > 2.5) {
    scareCrows(at, 0.14, 30);
    onomatopeeLegere('L’ÉPOUVANTAIL !', at, '#f2c230', 1.6);
    return true;
  }
  return false;
}
function crowFly(k, tg, dt, spd = 0.16) {
  k.st = 'fly';
  k.alt = Math.min(1.5, k.alt + dt * 1.6);
  return Animal.marcherVers(k, tg, spd, dt, () => true);
}
function scareCrows(p, r, t) {
  for (const k of corbeaux)
    if (k.p.dot(p) > Math.cos(r)) {
      k.scare = Math.max(k.scare, t);
      k.food = null;
      if (k.st === 'peck') k.st = 'fly';
    }
}
function crowSeed(p) {
  const q = Sphere.autourDe(p, 0.07, q => Planete.convientALHerbe(q) && !herbes.some(g => g.p.dot(q) > Math.cos(0.03)), 10);
  if (Math.random() < 0.45) return;
  if (q && Math.random() < 0.7) {
    if (teintesDeNuit.herbe(q, 0.5)) {
      onomatopeeLegere('PLOC', q, '#9be07a', 2.5);
      compteurs.crowSeed = (compteurs.crowSeed || 0) + 1;
    }
    return;
  }
  const t = Sphere.autourDe(
    p,
    0.07,
    q => okTree(q) && !arbres.some(o => o.p.dot(q) > Math.cos(0.028)) && !colonies.some(c => c.p.dot(q) > Math.cos(0.15)),
    10
  );
  if (t && arbres.length < MAXT) {
    addRes(arbres, MAXT, t, 0.12);
    arbres[arbres.length - 1].sap = true;
    onomatopeeLegere('PLOC', t, '#9be07a', 2.5);
    compteurs.crowSeed = (compteurs.crowSeed || 0) + 1;
  }
}

/* Castors : ils rongent les arbres pour bâtir un barrage ; l'étang garde les prés verts */
const beavOk = q => !Planete.estPolaire(q) && Planete.altitude(q) < 0.1;
function pickBeav() {
  for (let i = 0; i < 4000; i++) {
    const p = Sphere.lieuAuHasard(),
      h = Planete.altitude(p);
    if (h < 0.006 || h > 0.03 || Math.abs(p.y) > POLE - 0.1 || Planete.estDesert(p)) continue;
    if (
      colonies.some(c => c.p.dot(p) > Math.cos(0.45)) ||
      !colonies.some(c => c.p.dot(p) > Math.cos(0.95)) ||
      tanieres.some(d => d.p.dot(p) > Math.cos(0.3))
    )
      continue;
    let w = null;
    for (let k = 0; k < 12 && !w; k++) {
      const q = Sphere.decaler(p, 0.06, (k / 12) * TAU, new V3());
      if (Planete.altitude(q) < -0.006) w = q;
    }
    if (!w) continue;
    if (arbres.filter(t => t.p.dot(p) > Math.cos(0.3)).length < 4) continue;
    const away = tangentTo(p, w).negate(),
      pc = p.clone().multiplyScalar(Math.cos(0.1)).addScaledVector(away, Math.sin(0.1)).normalize();
    if (Planete.altitude(pc) <= NIVEAU_DES_TERRES + 0.004) continue;
    return { p, w, pc };
  }
  return null;
}
function makeBeaver(p) {
  if (castors.length >= MAXBV) return null;
  const b = new Castor({
    id: ++sid,
    p: p.clone(),
    head: Sphere.capAuHasard(p),
    st: 0,
    tree: null,
    carry: 0,
    t: rnd(1, 4),
    alive: true,
    moving: 0,
    glow: 0,
    tg: null,
    kind: 'beaver'
  });
  b.name = nameFor(BEAVN, b.id);
  castors.push(b);
  return b;
}

function damBreak() {
  const S = lesBarrages;
  if (!S.site || S.prog < 0.15) return false;
  const was = S.done,
    wood = Math.round(2 + S.prog * 4);
  S.prog = 0;
  S.done = false;
  S.flee = 25;
  zones = zones.filter(z => z.k !== 'pond');
  for (const b of lapins) if (b.alive && b.p.dot(S.pc) > Math.cos(0.06)) b.alive = false;
  rainOn(S.pc, 0.14, false);
  natAdd('eau', 0.05);
  const c = colonies.length ? colonies.reduce((a, c) => (c.p.dot(S.site) > a.p.dot(S.site) ? c : a)) : null;
  if (c && c.p.dot(S.site) > Math.cos(1)) c.res.bois += wood;
  for (let i = 0; i < 3; i++) lancerGerbe(0, S.site, ['#6cc8ff', '#ffffff', '#8b5a2b'], 14, 1.4, 1.8, 1.4, 0.07, 2.5);
  onomatopee('SPLAAASH !', S.site, '#6cc8ff', 1.5);
  compteurs.damBreak = (compteurs.damBreak || 0) + 1;
  ecrireAuJournal(
    `Le barrage cède${was ? ' et l’étang se vide' : ''} : ${c && c.p.dot(S.site) > Math.cos(1) ? `${wood} bois flotté dérive jusqu’à ${c.name}` : 'les rondins dérivent au loin'}. Les castors fuient… puis recommenceront.`,
    c
  );
  return true;
}

function seedFauna() {
  for (let i = 0; i < 3; i++) {
    const t = pick(arbres.filter(roostOk));
    if (t) makeCrow(t);
  }
  lesBarrages.castors(pickBeav());
}
function faunaTick(dt) {
  if (mode !== 'cozy') for (const k of corbeaux) fauneSauvage.corbeau(k, dt);
  if (corbeaux.some(k => k.dead)) corbeaux = corbeaux.filter(k => !k.dead);
  for (const b of castors) if (b.alive) lesBarrages.castor(b, dt);
  if (castors.some(b => !b.alive)) castors = castors.filter(b => b.alive);
}

function faunaBless(p, cr) {
  let nc = 0;
  const cc = Math.min(cr, Math.cos(0.12));
  for (const k of corbeaux)
    if (k.p.dot(p) > cc) {
      k.fed = 60;
      k.hunger = 0;
      k.glow = 2;
      k.food = null;
      k.scare = 0;
      if (k.st === 'peck') k.st = 'fly';
      nc++;
    }
  if (nc) {
    onomatopee('CROA ? MERCI !', p, '#ffe9a0', 1.1);
    ecrireAuJournal(
      `${plural(nc, 'corbeau')} béni${nc > 1 ? 's' : ''} : rassasiés, ils laissent les champs et sèment des graines en volant`
    );
    compteurs.crowBless = (compteurs.crowBless || 0) + nc;
    natAdd('vie', 0.01);
  }
  const S = lesBarrages;
  if (
    S.site &&
    (castors.some(b => b.p.dot(p) > cr) ||
      S.site.dot(p) > Math.cos(0.1) ||
      S.w.dot(p) > Math.cos(0.1) ||
      (S.done && S.pc.dot(p) > Math.cos(0.12)))
  ) {
    S.boost = 60;
    S.flee = 0;
    for (const b of castors) b.glow = 2;
    compteurs.beavBless = (compteurs.beavBless || 0) + 1;
    if (S.done) {
      for (let i = 0; i < 3; i++) {
        const q = Sphere.autourDe(S.pc, 0.15, q => Planete.convientALHerbe(q) && !herbes.some(g => g.p.dot(q) > Math.cos(0.03)), 12);
        if (q) teintesDeNuit.herbe(q, 0.9);
      }
      onomatopee('L’ÉTANG REVERDIT !', S.pc, '#9be07a', 1.1);
      ecrireAuJournal('Bénédiction sur l’étang des castors : les berges reverdissent');
    } else {
      onomatopee('AU BOULOT !', S.site, '#c98a4b', 1.2);
      ecrireAuJournal(
        'Les castors bénis redoublent d’ardeur : le barrage monte deux fois plus vite… et les arbres tombent deux fois plus vite'
      );
    }
  }
}
function faunaBolt(p) {
  let kc = 0,
    kb = 0,
    sc = 0;
  for (const k of corbeaux)
    if (!k.dead && k.p.dot(p) > Math.cos(0.045)) {
      k.dead = true;
      kc++;
      lancerGerbe(0, k.p, ['#2c2c38', '#55556a', '#1d1d27'], 10, 1.2, 1.6, 1.2, 0.05, 1.5);
    }
  for (const k of corbeaux)
    if (!k.dead && k.p.dot(p) > Math.cos(0.6)) {
      k.scare = 40;
      k.food = null;
      k.fed = 0;
      if (k.st === 'peck') k.st = 'fly';
      sc++;
    }
  for (const b of castors)
    if (b.alive && b.p.dot(p) > Math.cos(0.06)) {
      b.alive = false;
      kb++;
    }
  if (kc) onomatopee('CROAAA !', p, '#55556a', 1.2);
  if (kc || kb)
    ecrireAuJournal(
      `Foudre : ${kc ? plural(kc, 'corbeau') : ''}${kc && kb ? ' et ' : ''}${kb ? plural(kb, 'castor') : ''} foudroyé${kc + kb > 1 ? 's' : ''}${sc ? ' — les autres corbeaux fuient, terrifiés' : ''}`
    );
  else if (sc) ecrireAuJournal('Les corbeaux s’envolent, terrifiés par la foudre');
  if (kc) corbeaux = corbeaux.filter(k => !k.dead);
  if (kb) castors = castors.filter(b => b.alive);
}
const _cwA = new THREE.Matrix4(),
  _cwB = new THREE.Matrix4(),
  _cwC = new THREE.Matrix4(),
  _scq = new V3();
const _cwD = new THREE.Matrix4(),
  _cwH = new V3();
function wingSet(mesh, i, side, a, fold) {
  _cwB.makeTranslation(side * 0.05, 0.16, 0).multiply(_cwC.makeRotationZ(side * a));
  if (fold) _cwB.multiply(_cwC.makeScale(0.55, 1, 1));
  mesh.setMatrixAt(i, _cwD.multiplyMatrices(_cwA, _cwB));
}
