/* ---------- Colonies, savoirs et ères ---------- */
const afford = (c, cost) => Object.entries(cost).every(([k, v]) => c.res[k] >= v);
const pay = (c, cost) => {
  for (const [k, v] of Object.entries(cost)) c.res[k] -= v;
};
function goalVal(c, g) {
  const [k, a, b] = g;
  if (k === 'pop') return [c.pop, a];
  if (k === 'res') return [Math.floor(c.res[a]), b];
  if (k === 'tech') return [c.tech.has(a) ? 1 : 0, 1];
  if (k === 'bld') return [c.bld[a], b];
  if (k === 'trades') return [c.trades, a];
  if (k === 'nodes') return [nNodes(c), a];
  if (k === 'doct') return [c.doct ? 1 : 0, 1];
  if (k === 'feat')
    return c.doct === 'agr'
      ? [c.wk, 8]
      : c.doct === 'pac'
        ? [chiens.filter(d => !d.gone && d.col === colonies.indexOf(c)).length, 3]
        : c.doct === 'coo'
          ? [c.bld.muraille, 1]
          : [0, 1];
  return [c.repel, a];
}
function goalTxt(g, c) {
  const [k, a, b] = g;
  if (k === 'nodes') return 'Évolutions acquises';
  if (k === 'doct') return 'Doctrine : 4e palier d’une voie';
  if (k === 'feat')
    return !c || !c.doct
      ? 'Exploit de la doctrine'
      : c.doct === 'agr'
        ? 'Loups abattus'
        : c.doct === 'pac'
          ? 'Chiens de berger'
          : 'Muraille';
  if (k === 'pop') return 'Moutons';
  if (k === 'res') return `${cap(a)} en réserve`;
  if (k === 'tech') return `Savoir : ${TECHS.find(t => t.id === a).n}`;
  if (k === 'bld') return b > 1 ? BLD[a].pl : BLD[a].n;
  if (k === 'trades') return 'Échanges réussis';
  return 'Loups repoussés';
}
function plan(c) {
  c.need.fill(0);
  let want = null;
  if (c.tech.has('charpente') && !c.site) {
    const B = c.bld,
      P = c.tech.has('pierre'),
      A = c.tech.has('agri'),
      full = r => c.res[r] >= capR(c, r) * 0.8;
    if (c.pop >= capOf(c) - 1 && B.maison < 7) want = 'maison';
    else if (!B.palissade && !B.muraille) want = 'palissade';
    else if (A && !B.grenier && (full('foin') || ecosysteme.si >= 2)) want = 'grenier';
    else if (P && B.entrepot < 2 && (full('bois') || full('pierre') || full('laine'))) want = 'entrepot';
    else if (c.tech.has('vigilance') && !B.tour) want = 'tour';
    else if (P && !B.puits) want = 'puits';
    else if ((c.tech.has('troc') || c.tech.has('commerce')) && !B.marche) want = 'marche';
    else if (P && !B.autel && c.res.laine >= 4) want = 'autel';
    else if (A && P && B.grenier && !B.moulin) want = 'moulin';
    else if (c.tech.has('phalange') && P && !B.arene) want = 'arene';
    else if (c.tech.has('transhumance') && !B.jardin) want = 'jardin';
    else if (c.tech.has('cite') && !B.muraille) want = 'muraille';
    else if (A && !B.grenier) want = 'grenier';
    else if (B.maison < 7 && c.pop >= capOf(c) - 3) want = 'maison';
    if (want && afford(c, BLD[want].cost)) (startSite(c, want), (want = null));
  }
  const cost = want ? BLD[want].cost : {};
  const tcost = {};
  const lackB = (cost.bois || 0) > c.res.bois || (tcost.bois || 0) > c.res.bois,
    lackP = (cost.pierre || 0) > c.res.pierre || (tcost.pierre || 0) > c.res.pierre;
  const winB = ecosysteme.si >= 2 && c.res.bois < winterNeed(c) ? 0.3 : 0;
  c.need[7] = c.res.bois >= capR(c, 'bois') * 0.9 ? -0.45 : (lackB ? 0.35 : c.res.bois > 40 ? -0.25 : 0.1) + winB;
  c.need[8] = c.res.pierre >= capR(c, 'pierre') * 0.9 ? -0.45 : lackP ? 0.35 : c.res.pierre < c.res.bois / 3 ? 0.2 : 0;
  c.need[9] = c.site ? 0.5 : 0;
  c.need[10] = c.bld.marche ? 0.2 : 0;
  c.need[11] = c.alertT > 0 ? 0.4 : 0;
  c.need[12] =
    c.res.foin >= capR(c, 'foin') * 0.9
      ? -0.4
      : (c.res.foin < 4 + c.pop * 0.6 ? 0.35 : c.res.foin > 35 ? -0.3 : 0.05) +
        (c.field && c.field.g >= 1 ? 0.25 : 0) +
        (ecosysteme.si === 2 ? 0.2 : 0);
}
function startSite(c, t) {
  pay(c, BLD[t].cost);
  let p;
  if (t === 'maison') {
    for (let i = 0; i < 30 && !p; i++) {
      const q = Sphere.decaler(c.p, rnd(0.13, 0.16), rnd(0, TAU), new V3());
      if (Planete.estTerre(q) && !c.blds.some(b => b.p.dot(q) > Math.cos(0.035))) p = q;
    }
  } else if (t === 'tour') p = Sphere.autourDe(c.p, 0.16, q => Planete.estTerre(q) && q.dot(c.p) < Math.cos(0.13), 30);
  else if (t === 'marche') p = Sphere.autourDe(c.p, 0.08, q => Planete.estTerre(q) && q.dot(c.p) < Math.cos(0.05), 30);
  else if (!RING_BLD.includes(t)) {
    for (let i = 0; i < 40 && !p; i++) {
      const q = Sphere.decaler(c.p, rnd(0.075, 0.13), rnd(0, TAU), new V3());
      if (
        Planete.estTerre(q) &&
        !c.blds.some(b => b.p.dot(q) > Math.cos(0.04)) &&
        !(c.field && c.field.p.dot(q) > Math.cos(0.1)) &&
        q.dot(c.manger || c.p) < Math.cos(0.04)
      )
        p = q;
    }
  }
  p = p || Sphere.decaler(c.p, 0.06, rnd(0, TAU), new V3());
  c.site = { t, p, prog: 0 };
  ecrireAuJournal(`${c.name} commence : ${BLD[t].n}`, c);
  buildHome(c);
}
function finishSite(c) {
  const site = c.site;
  c.site = null;
  c.bld[site.t]++;
  if (site.t === 'palissade') c.palHp = 100;
  if (!RING_BLD.includes(site.t)) c.blds.push({ t: site.t, p: site.p });
  for (const s of moutons)
    if (s.alive && s.col === colonies.indexOf(c) && s.p.dot(site.p) > Math.cos(0.08)) {
      signal(s, 0.6);
      if (s.act === 9) s.done = true;
    }
  ecrireAuJournal(`${c.name} achève : ${BLD[site.t].n}`, c);
  onomatopee('ET VOILÀ !', site.p, '#ffffff', 1.1);
  fxPuff(site.p, c.ui);
  buildHome(c);
}

function dayTick() {
  for (const c of colonies) {
    const n = Horloge.faitNuit(c.p);
    if (c.wasN !== undefined && n !== c.wasN) onomatopee(n ? 'BONNE NUIT… ZZZ' : 'COCORICO !', c.p, n ? '#b9c6ff' : '#ffd23f', 0.9);
    c.wasN = n;
  }
}
