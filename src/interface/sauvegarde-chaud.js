/* ---------- Sauvegarde à chaud ---------- */
const v3 = a => new V3(a[0], a[1], a[2]);
const r3 = v => v.toArray().map(x => +x.toFixed(5));
const rq = q => Array.from(q, v => +v.toFixed(3));
function snap() {
  if (!cols.length) return {};
  return { v: 3, T, mana, speed, started, th: thMode, sid, bumps: bumps.map(b => [b.x, b.y, b.z, b.a, +b.c.toFixed(6)]), rival: rival.foi,
    cols: cols.map(c => ({ p: r3(c.p), rot: c.rot, era: c.era, res: c.res, bld: c.bld, blds: c.blds.map(b => [b.t, ...r3(b.p)]), tech: [...c.tech], prac: c.prac, trades: c.trades, repel: c.repel, we: c.wheatEat || 0, pt: c.pigTrades || 0, dk: c.disgK || 0, wy: c.way, dc: c.doct, palHp: c.palHp, site: c.site && { t: c.site.t, p: r3(c.site.p), prog: c.site.prog }, tr: [...c.tr], pi: c.piety, ri: [...c.rites.keys()], tb: [...c.taboos], ck: c.crowK || 0, dm: Math.round(c.damT || 0), fd: c.field && [...r3(c.field.p), +c.field.g.toFixed(3), c.field.sown ? 1 : 0, c.field.stock] })),
    dens: dens.map(d => ({ pk: d.pk, kn: [...(d.know || [])], p: r3(d.p), food: d.food, kills: d.kills, stage: d.stage, q: rq(d.q), spawnT: Math.min(d.spawnT, 1e6) })),
    na: NA,
    sheep: sheep.map(s => ({ n: s.name, c: s.col, p: r3(s.p), h: s.hunger, hp: s.hp, a: s.age, l: s.life, cd: s.cd, g: s.grow, Q: rq(s.Q), sk: rq(s.sk), pr: s.prophet ? 1 : 0, tr: s.tr && s.tr.length ? s.tr : undefined, gn: s.gen > 1 ? s.gen : undefined, pa: s.par, lv: s.love && !Animal.estMort(s.love) ? sheep.indexOf(s.love) : undefined, fr: s.frus || undefined })),
    wolves: wolves.map(w => ({ n: w.name, d: w.den, p: r3(w.p), h: w.hunger, hp: w.hp, Q: rq(w.Q), tm: w.tame || 0, lv: w.love && !Animal.estMort(w.love) ? wolves.indexOf(w.love) : undefined, fr: w.frus || undefined })),
    dogs: dogs.map(d => ({ n: d.name, c: d.col, p: r3(d.p), hp: d.hp, l: d.loyal, Q: rq(d.Q), wn: d.wolfName || '' })),
    rabbits: rabbits.map(b => [...r3(b.p), Math.round(b.age)]),
    trees: trees.map(t => [...r3(t.p), +t.amt.toFixed(2), t.vig, t.sap ? 1 : 0]), rocks: rocks.map(t => [...r3(t.p), +t.amt.toFixed(2)]),
    grass: grass.map(g => [...r3(g.p), +g.amount.toFixed(2), +g.hp.toFixed(2), g.wheat ? soils.indexOf(g.wheat) : -1]), soils: soils.map(o => [...r3(o.p), +o.r.toFixed(3), Math.round(o.t)]), nat: NATK.map(k => +NAT[k].toFixed(3)), cat: [Math.round(CAT.drought), Math.round(CAT.plague), Math.round(CAT.cdT)], pig: PIG.arrived ? { camp: r3(PIG.camp), gen: PIG.gen, back: Math.round(PIG.backT), l: pigs.map(pg => ({ t: pg.t, n: pg.name, a: pg.alive ? 1 : 0, p: r3(pg.p), st: pg.stock, h: [...r3(pg.house.p), +pg.house.prog.toFixed(3), +Math.min(pg.house.hp, 99).toFixed(2), pg.house.ruin ? 1 : 0] })) } : null, bio: { des: BIO.des && [...r3(BIO.des.p), BIO.des.r], bv: BEAV.site && { p: r3(BEAV.site), w: r3(BEAV.w), pc: r3(BEAV.pc), prog: +BEAV.prog.toFixed(3), n: beavers.length }, cr: crows.length }, zones: zones.filter(z => z.k === 'spring' || z.k === 'desert' || z.k === 'oasis').map(z => [z.k, ...r3(z.p), z.r, Math.round(Math.min(z.t, 1e9))]) };
}
function load(d) {
  T = d.T; mana = d.mana; speed = d.speed || 1; sid = d.sid || 0; setTh(d.th || 0);
  rival.foi = d.rival || 0;
  for (const [x, y, z, a, cc] of d.bumps || []) { const b = { x, y, z, a, c: cc ?? Math.cos(.12) }; bumps.push(b); for (let i = 0; i < NV; i++) hv[i] += bumpAt(b, dirs[i * 3], dirs[i * 3 + 1], dirs[i * 3 + 2]); }
  if (bumps.length) refresh();
  if (d.bio && d.bio.des) setDesert(v3(d.bio.des), d.bio.des[3]);
  const na0 = d.na || 12, ri = i => (i / na0 | 0) * NA + i % na0, rQ = q => { if (!q || q.length === 8 * NA) return q; const o = new Float32Array(8 * NA); for (let st = 0; st < 8; st++) for (let a = 0; a < NA; a++) o[st * NA + a] = a < na0 ? q[st * na0 + a] : rnd(-.1, .1); return o; };
  for (const x of d.cols) { x.res = Object.assign({ bois: 0, pierre: 0, laine: 0, foin: 8 }, x.res); while (x.prac.length < NA) x.prac.push(0); if (na0 !== NA) { x.tr = x.tr.map(ri); x.ri = (x.ri || []).map(ri); x.tb = (x.tb || []).map(ri); } }
  for (const x of d.sheep) x.Q = rQ(x.Q);
  cols = d.cols.map((x, i) => Object.assign(mkCol(i, v3(x.p)), { rot: x.rot, era: x.era, res: x.res, bld: Object.assign(mkCol(i, v3(x.p)).bld, x.bld), wheatEat: x.we || 0, crowK: x.ck || 0, damT: x.dm || 0, pigTrades: x.pt || 0, disgK: x.dk || 0, field: x.fd ? { p: v3(x.fd), g: x.fd[3], sown: !!x.fd[4], stock: x.fd[5], tend: 0 } : null, blds: x.blds.map(b => ({ t: b[0], p: v3(b.slice(1)) })), tech: new Set([...x.tech, ...(x.fd ? ['agri'] : [])]), prac: x.prac, trades: x.trades, repel: x.repel, palHp: x.palHp,
    site: x.site && { t: x.site.t, p: v3(x.site.p), prog: x.site.prog }, tr: new Set(x.tr), way: Object.assign({ agr: 0, pac: 0, coo: 0 }, x.wy), doct: x.dc || null, piety: x.pi ?? .6, rites: new Map((x.ri || []).map(i => [i, { since: 0 }])), taboos: new Set(x.tb || []) }));
  for (const c of cols) for (const k of WAYK) c.way[k] = Math.max(c.way[k], WAY_AT[wayTier(c, k) - 1] || 0);
  dens = d.dens.map((x, i) => Object.assign(mkDen(i, v3(x.p)), { pk: x.pk || {}, know: new Set(x.kn || []), food: x.food, kills: x.kills, stage: x.stage, q: Float32Array.from(x.q), spawnT: x.spawnT }));
  cols.forEach(buildHome); dens.forEach(buildDen);
  for (const t of d.trees) { addRes(trees, MAXT, v3(t), t[3]); const x = trees[trees.length - 1]; if (x && t[4] != null) { x.vig = t[4]; x.sap = !!t[5]; } }
  for (const t of d.rocks) addRes(rocks, MAXR, v3(t), t[3]);
  if (d.nat) NATK.forEach((k, i) => { NAT[k] = d.nat[i] || 0; });
  if (d.pig) { PIG.arrived = true; PIG.camp = v3(d.pig.camp); PIG.gen = d.pig.gen || 1; PIG.backT = d.pig.back || 0;
    pigs = d.pig.l.map((x, i) => (new Cochon({ id: ++sid, name: x.n, t: x.t, p: v3(x.p), head: Sphere.capAuHasard(v3(x.p)), alive: !!x.a, house: { t: x.t, p: v3(x.h), prog: x.h[3], hp: x.h[4], ruin: !!x.h[5], g: null }, stock: Object.assign({ foin: 0, bois: 0, pierre: 0, laine: 0 }, x.st), in: null, inT: 0, tg: null, src: null, workT: 0, mktT: 10 + i * 10, market: null, mktWait: 0, wary: 0, flee: 0, moving: 0, trades: 0 })));
    pigs.forEach(pg => buildPigHouse(pg.house)); }
  if (d.cat) { CAT.drought = d.cat[0]; CAT.plague = d.cat[1]; CAT.cdT = d.cat[2]; }
  for (const z of d.zones || []) mkZone(z[0], v3(z.slice(1)), z[4], z[5], z[0] === 'desert' ? 22 : 6);
  for (const o of d.soils || []) { addSoil(v3(o)); const so = soils[soils.length - 1]; if (so) { so.r = o[3]; so.t = o[4]; } }
  for (const g of d.grass) { const x = NTG.herbe(v3(g), g[3]); if (x && g[4] != null) x.hp = g[4]; if (x && g[5] >= 0 && soils[g[5]]) x.wheat = soils[g[5]]; }
  if (d.rabbits) for (const b of d.rabbits) makeRabbit(v3(b), b[3]); else seedRabbits();
  if (d.bio) { if (d.bio.bv) BEAV.castors({ p: v3(d.bio.bv.p), w: v3(d.bio.bv.w), pc: v3(d.bio.bv.pc) }, d.bio.bv.prog, d.bio.bv.n); for (let i = 0; i < (d.bio.cr || 0); i++) { const t = pick(trees.filter(roostOk)); if (t) makeCrow(t); } } else seedFauna();
  ecoState(); ECO.last = ECO.si; ECO.frozen = ECO.freeze > .6; buildIce();
  for (const x of d.sheep) { const s = makeSheep(x.c, v3(x.p), x.Q, x.a); Object.assign(s, { name: x.n, hunger: x.h, hp: x.hp, life: x.l, cd: x.cd, grow: x.g }); s.sk.set(x.sk); if (x.pr) { s.prophet = true; s.grace = 5; prophet = s; } s.tr = x.tr || []; s.gen = x.gn || 1; s.par = x.pa; if (s.gen > 1) cols[s.col].genMax = Math.max(cols[s.col].genMax || 1, s.gen); }
  d.sheep.forEach((x, i) => { const s = sheep[i], o = x.lv != null && sheep[x.lv]; if (s && o && !s.love) { pairUp(s, o); s.frus = o.frus = x.fr || 0; } });
  for (const x of d.wolves) { const w = makeWolf(dens[x.d], v3(x.p), x.Q); Object.assign(w, { name: x.n, hunger: x.h, hp: x.hp, tame: x.tm || 0 }); }
  { const w0 = wolves.length - d.wolves.length; d.wolves.forEach((x, i) => { const w = wolves[w0 + i], o = x.lv != null && wolves[w0 + x.lv]; if (w && o && !w.love) { pairUp(w, o); w.frus = o.frus = x.fr || 0; } }); }
  for (const x of d.dogs || []) makeDog({ name: x.n, col: x.c, p: v3(x.p), hp: x.hp, loyal: x.l, Q: Float32Array.from(x.Q), wolfName: x.wn });
}
function reset() { BEAV.vider(); pigs.forEach(pg => pg.house.g && pigGroup.remove(pg.house.g)); pigs = []; Object.assign(PIG, { camp: null, arrived: false, backT: 0, gen: 0 }); parts.length = 0; soils = []; fires = []; zones = []; if (floodMesh) { scene.remove(floodMesh); floodMesh = null; } flood = null; Object.assign(CAT, { blaze: null, drought: 0, plague: 0, cdT: 0, n: 0 }); NATK.forEach(k => { NAT[k] = 0; }); NAT.omen = {}; NAT.t0 = 0; mills.length = 0; rabbits = []; storms.forEach(s => scene.remove(s.g)); storms = []; ECO.last = -1; cols.forEach(c => c.glow && scene.remove(c.glow)); dens.forEach(d => d.glow && scene.remove(d.glow)); baits.forEach(b => scene.remove(b.m)); decoys.forEach(d => scene.remove(d.m)); baits = []; decoys = []; prophet = null; sheep = []; wolves = []; dogs = []; grass = []; trees = []; rocks = []; cols.forEach(c => c.g && coloniesGroup.remove(c.g)); dens.forEach(d => d.g && coloniesGroup.remove(d.g)); cols = []; dens = []; }

function start(d) {
  if (PAGE === 'cozy') { window.claude?.hot?.snapshot?.(snap); setTool('look'); setHint(); czBoot(); return boucle(); }
  try { if (d && d.v === 3) load(d); else newWorld(); } catch (err) { console.error(err); reset(); newWorld(); }
  Regard.viser(cols[0].p); camS.th = camS.tth; camS.ph = camS.tph; camS.tth = null;
  setTool('look'); setHint();
  window.claude?.hot?.snapshot?.(snap);
  for (const b of $('menu').querySelectorAll('.mbtn')) b.disabled = false;
  if (d && d.v === 3 && d.started) play();
  else store.get('introSeen').then(v => { if (!v && !started && !cine) { $('cineGate').hidden = false; $('cineGo').focus(); } });
  cols.forEach((c, ci) => colonyTick(c, ci, 0)); traditions(); uiTick(); boucle();
}
function boucle() {
  let last = performance.now(), ui = 0;
  let frame = 0;
  const frameStep = rdt => {
    if (!paused) { let dt = rdt * (slowNow() ? .25 : speed) * (BLE.on ? .45 : 1); const pm = isCozy() && (speed > 1 || rdt > .034) ? .1 : .05, t0 = performance.now(); while (dt > 0) { const s = Math.min(pm, dt); sim(s); dt -= s; if (pm > .05 && performance.now() - t0 > 7) break; } PHN.sim += performance.now() - t0; PHN.n++; }
    if (slowmo && started) { mana -= rdt * .7; stats.spent += rdt * .7; if (mana <= 0) { mana = 0; setSlow(false); log('La foi s’épuise : fin du ralenti.'); } }
    if (cine) cineTick(rdt);
    if (mode === 'cozy' && started) { CZ.dessiner(rdt); czNotes(rdt); }
    draw(rdt);
    tutoUpdate(rdt); mapTick(rdt);
    if ((ui += rdt) > .4) { ui = 0; uiTick(); renderLog(); renderObj(); tuneStats(); }
    if (mode === 'sandbox' && started && !paused && (saveT += rdt) > 45) { saveT = 0; saveGame(); }
  };
  window.__frame = rdt => { frameStep(rdt); if (AU) audioTick(); };
  const loop = now => {
    requestAnimationFrame(loop);
    if (window.__capOn || LOAD.on) { last = now; return; }
    { const c = Math.max(PERF.cap || 0, REP.avancer(now)); if (c && isCozy() && now - last < c) return; } /* économe : trente images par seconde, le téléphone reste froid */
    perfTick(now - last); frame++;
    const _ms = now - last, rdt = Math.min(.05, _ms / 1000); last = now;
    const _t0 = performance.now(); frameStep(rdt); if (isCozy()) FU.image(_ms, performance.now() - _t0); if (isCozy() && (TLG.ph -= rdt) < 0) TLG.photo();
  };
  requestAnimationFrame(loop);
}
FS.demarrer();
window.__lordsheep = { get mode() { return LOAD.on ? 'genese' : mode; } };
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
