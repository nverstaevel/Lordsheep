/* Injecté par acces.js au cœur de la page de test : ce fichier s'exécute dans la portée du jeu. */
window.__noms = NOMS;
/** Traduit les anciens noms ; une méthode passée sans être appelée garde son objet. */
window.__tr = s => String(s).replace(/(?<![.\w$'"])[A-Za-z_$][\w$]*(?=(\s*\()?)/g, (m, appel) => {
  if (!Object.hasOwn(__noms, m)) return m;
  const n = __noms[m];
  if (n[0] === '.') return `((bete, ...reste) => bete${n}(...reste))`; // devenu un geste de l'espèce
  const i = n.lastIndexOf('.');
  return i < 0 || appel ? n : `(${n}.bind(${n.slice(0, i)}))`;
});
window.__lire = s => eval(__tr(s));
window.__lordsheep = new Proxy({
  ruD: p => Planete.distanceAuRuisseau(p),
  ruWet: (p, m) => Planete.estMouille(p, m),
  mtSlope: q => Planete.pente(q),
  mtNo: q => Planete.estTropRaide(q),
  zgTick: dt => ZG.battre(dt),
  vgFall: () => VG.tomber(),
  grassL: () => grass,
  zaEssaim: h => RUCHE.essaim(h),
  touch: p => CZ.toucher(p, false, 0, 0),
  auInfo: () => AU && ({ st: AU.ctx.state, cz: !!AU.czM, step: AU.czStep, g: AU.czM && AU.czM.gain.value, snd: sndMode }),
  camInfo: () => `${camS.th.toFixed(2)},${camS.ph.toFixed(2)},${camS.d.toFixed(1)}`,
  sunD: () => sunDir.clone(),
  aurInfo: () => ({ vis: czAur.visible, op: czAur.material.opacity, k: czAurK(), c0: Array.from(czAur.geometry.attributes.color.array.slice(0, 6)), p0: Array.from(czAur.geometry.attributes.position.array.slice(0, 6)) }),
  find: f => { for (let i = 0; i < 8000; i++) { const q = Sphere.lieuAuHasard(); if (f(q)) return q; } return null; },
  get dayLand() { return () => this.find(q => Planete.altitude(q) > .02 && Planete.altitude(q) < .1 && q.dot(sunDir) > .5 && !Planete.estPolaire(q) && !Planete.estDesert(q)); },
  get daySea() { return () => this.find(q => Planete.altitude(q) < -.02 && q.dot(sunDir) > .5 && !Planete.estPolaire(q)); },
  get nightLand() { return () => this.find(q => Planete.altitude(q) > .02 && Planete.altitude(q) < .1 && q.dot(sunDir) < -.4 && !Planete.estPolaire(q)); },
  get dayForest() { return () => this.find(q => q.dot(sunDir) > .4 && Sphere.plusProche(trees, q, .06, t => t.amt >= 1)); },
  aimAt: (p, d) => { Regard.viser(p); camS.th = camS.tth; camS.ph = camS.tph; camS.tth = null; camS.tp = null; camS.d = d; },
  setT: v => { T = v; CLK = v; },
  applyR: (id, p, r) => { mana = 100; gestR = r; try { apply(id, p); } finally { gestR = null; } },
  achGot: () => achGot,
  log: (t, c, a) => log(t, c, a),
  birth: (a, b, c, k) => birth(a, b, c, k),
  sel: e => { selected = e; uiTick(); },
  get stats2() { return stats; },
  snap: () => snap(),
  get zones2() { return zones; },
  applyReal: (id, p) => apply(id, p),
  get mode() { return LOAD.on ? 'genese' : mode; },
  catastrophe: k => CAT.declencher(k),
  get storms2() { return storms; },
  sim: dt => sim(dt),
  apply: (id, p) => { mana = 100; apply(id, p); },
  startMode: m => startMode(m),
  mapHeat: () => mapHeat(),
  tameable: w => tameable(w),
  toggleMap: (o, r) => toggleMap(o, r),
  tutoGo: i => tutoGo(i),
  saveGame: () => saveGame(),
  aim: p => Regard.viser(p),
  setT: t => { T = t; CLK = t; },
  cineNext: () => cineNext(),
  startCine: () => startCine(),
  endCine: () => endCine(),
  eco: () => `herbe ${grass.length} morte ${stats.grassDead || 0} · arbres ${trees.filter(t => t.amt >= 1).length}/${trees.length} morts ${stats.treesDead || 0} · roches ${rocks.filter(r => r.amt >= 1).length}/${rocks.length} · lapins ${rabbits.length} mangés ${stats.rabbitsEaten || 0} · nuages ${storms.filter(s => s.raining).length}/${storms.length} gel ${ECO.frozen}`
}, {
  get(raccourcis, k) {
    if (k in raccourcis) return raccourcis[k];
    return typeof k === 'string' && /^[A-Za-z_$][\w$]*$/.test(k) ? __lire(`typeof ${k} === 'undefined' ? undefined : ${k}`) : undefined;
  }
});
