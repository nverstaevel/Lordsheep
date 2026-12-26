/* ================= Les petites familles =================
   Les jeunes regardent, essaient, ratent, recommencent. Chacun garde un petit apprentissage (app, de 0 à 1) qui monte à chaque essai. */
class Oisillon extends Animal {}
class PetitesFamilles {
  st = {};
  O = [];
  on = 0;
  an = -1;

  noter(k, p) { this.st[k] = (this.st[k] || 0) + 1; CZ.evenement(k, p); z2See(k, p); }

  vivreOurse(dt) { const m = Z2.bears.find(b => !b.mere); if (!m) return; const c = Z2.bears.find(b => b.mere); if (!c && ECO.si === 0 && ECO.f > .05 && ECO.f < .6 && this.an !== ECO.year && m.st !== 'sleep' && !m.ea) { const q = randAround(m.p, .035, okDeer, 12); if (!q) return; this.an = ECO.year; Z2.bears.push(new Ours({ p: q, head: m.head.clone(), hc: m.hc, st: 'walk', t: 0, sc: TAILLE.bear * .42, ph: rnd(0, 9), up: 0, mere: m, app: 0, an: ECO.year, hcd: 1e9 })); this.noter('ourson', q); } }

  vivreNids(dt) { for (const n of AL.N) if (n.st === 'petits' && !n.cou && !n.env && n.t > 70 && !isNight(n.p) && !z3Rain(n.p)) { n.env = 1; for (let i = 0; i < Math.min(PFC.oisillons, n.n) && this.O.length < 6; i++) this.O.push(new Oisillon({ n, m: n.m, tr: n.tr, p: n.p.clone(), h: randTangent(n.p), y: 0, st: 'dedans', t: 1 + i * 7, ph: rnd(0, 9), app: .15 * i, k: 1, fl: 0, id: i })); }
  for (const o of this.O) { o.t -= dt; o.moving = 0; const yn = czGr(o.tr.p) + treeTop(o.tr) - .005; if (o.tr.dead && ['dedans', 'bord'].includes(o.st)) { o.x = 1; continue; }
    if (o.st === 'dedans') { if (o.t <= 0) { o.st = 'bord'; o.t = rnd(3.2, 4.6); o.n.n = Math.max(0, o.n.n - 1); o.p.copy(offsetDir(o.n.p, .0075, rnd(0, TAU), _va)); o.h.copy(_va).sub(o.n.p).addScaledVector(o.p, -o.p.dot(_vb.copy(_va).sub(o.n.p))).normalize(); o.y = yn; } continue; }
    if (o.st === 'bord') { o.y = yn; o.fl = o.t < 2.4 ? 1 : Math.sin(o.t * 2) > .3 ? 1 : 0; if (o.t <= 0) { const q = randAround(o.tr.p, .07, okFl, 14) || offsetDir(o.tr.p, .05, rnd(0, TAU), new V3()); pfVole(o, q, czGr(q), 1.7, 0); o.nx = 'sol'; this.noter('bordnid', o.p); czSfx('pepie', o.p); } continue; }
    if (o.st === 'vole') { o.fl = 1; o.u = Math.min(1, o.u + dt / o.du); const u = o.u * o.u * (3 - 2 * o.u); o.p.copy(o.a).lerp(o.b, u).normalize(); _va.copy(o.b).sub(o.a).addScaledVector(o.p, -o.p.dot(_vb.copy(o.b).sub(o.a))); if (_va.lengthSq() > 1e-9) o.h.copy(_va.normalize()); o.y = o.ya + (o.yb - o.ya) * u + o.arc * Math.sin(Math.PI * o.u) + .02 * Math.sin(o.u * 25 + o.ph) * Math.sin(Math.PI * o.u); if (o.u >= 1) { o.st = o.nx; o.t = o.nx === 'sol' ? rnd(3.5, 6) : 5; if (o.nx === 'sol') { pfPoudre(o.p); if (o.rate) this.noter('volrate', o.p); } else this.noter('premiervol', o.p); } continue; }
    if (o.st === 'sol') { o.fl = o.t < 1 ? 1 : 0; o.y = czGr(o.p); if (o.m && o.m.st === 'sol' && Math.random() < dt * .3) czSfx('pepie', o.p); o.ho = (o.ho ?? 1) - dt; if (o.ho <= 0) { o.ho = rnd(.7, 1.6); o.hk = 1; const q = randAround(o.p, .008, okFl, 5); if (q) { o.q = q; z2Head(o, q, 1); } } if (o.hk > 0) { o.hk = Math.max(0, o.hk - dt * 4); if (o.q) o.p.lerp(o.q, Math.min(1, dt * 6)).normalize(); o.y += .028 * Math.sin(Math.PI * o.hk); } if (isNight(o.p)) { o.app = 1; o.t = Math.min(o.t, .1); }
      if (o.t <= 0) { const t = nearestIn(trees, o.p, .3, t => !t.dead && t.amt >= 1 && !t.sap); if (!t) { o.x = 1; continue; } if (PFC.reussir(o) || o.app >= .95) { o.rate = 0; pfVole(o, offsetDir(t.p, .006 * (o.id + 1), o.id * 2.1, new V3()), czGr(t.p) + treeTop(t) - .012, 2.6, .25); o.nx = 'perche'; } else { const q = randAround(o.p, .035, okFl, 10) || o.p.clone(); o.rate = 1; pfVole(o, q, czGr(q), 1.25, .34 + .3 * o.app); o.nx = 'sol'; } } continue; }
    if (o.st === 'perche') { o.fl = 0; if (o.t <= 0) { o.k -= dt * .8; if (o.k <= 0) o.x = 1; } } }
  if (this.O.some(o => o.x)) this.O = this.O.filter(o => !o.x); }

  signaler(L) { if (!this.on || MT.play) return; for (const f of pfKits()) L.push({ k: 'fox', p: f.p, d: 13, w: 9 }); for (const e of pfFaons()) L.push({ k: 'deer', p: e.p, d: 13, w: e.nais !== undefined ? 34 : e.cap > 0 ? 14 : 4 }); for (const w of Z2.wolves) if (w.pup && (w.pj || w.hu > 0)) L.push({ k: 'wolf', p: w.p, d: 13, w: 13 }); const c = Z2.bears.find(b => b.mere); if (c && c.st !== 'sleep') L.push({ k: 'bear', p: c.p, d: 13.4, w: c.im ? 14 : 7 }); const o = this.O.find(o => o.st !== 'dedans'); if (o) L.push({ k: 'nid', p: o.p, d: 12.6, w: 22 }); }

  raconter(L) { if (!this.on || MT.play) return; for (const f of pfKits()) L.push({ k: 'fox', p: f.p, o: f, t: f.st === 'roule' ? 'Raté ! Le renardeau roule dans l’herbe' : f.st === 'pounce' ? 'Le renardeau copie le bond de sa mère' : f.st === 'sleep' ? 'Le renardeau dort contre sa mère' : f.app > .6 ? 'Un renardeau presque chasseur' : 'Un renardeau regarde comment on fait' });
  for (const e of pfFaons()) L.push({ k: 'deer', p: e.p, o: e, t: e.nais !== undefined ? e.nais < 14 ? 'Un faon vient de naître. Il essaie de se lever' : 'Le faon tient debout, il tremble encore' : e.cap > 0 ? 'Le faon fait des cabrioles autour de sa mère' : 'Un faon tacheté, jamais loin de la biche' });
  for (const w of Z2.wolves) if (w.pup) { if (w.pj) L.push({ k: 'wolf', p: w.p, o: w, t: 'Un louveteau chasse… la queue d’un grand' }); else if (Z2.pack && Z2.pack.st === 'howl') L.push({ k: 'wolf', p: w.p, o: w, t: w.app > .6 ? 'Le louveteau hurle presque juste' : 'Le louveteau essaie de hurler. Ça couine' }); }
  for (const b of Z2.bears) if (b.mere) L.push({ k: 'bear', p: b.p, o: b, t: b.st === 'roule' ? 'L’ourson a perdu l’équilibre' : b.im === 'fish' ? 'L’ourson pêche comme maman, sans poisson' : b.im === 'scratch' ? 'L’ourson se gratte le dos, lui aussi' : b.st === 'sleep' ? 'L’ourson dort contre l’ourse' : 'Un ourson trottine derrière sa mère' });
  for (const o of this.O) if (o.st !== 'dedans') L.push({ k: 'nid', p: o.p, t: o.st === 'bord' ? 'Un oisillon au bord du nid. C’est haut' : o.st === 'vole' ? 'Premier vol, un peu de travers' : o.st === 'perche' ? 'Il a réussi ! Il n’en revient pas' : 'Un oisillon au sol, il reprend son souffle' }); }
}
const PF = new PetitesFamilles();
class CarnetDeFamille {
  oisillons = 3;
  bas = .12;
  pente = .75;
  pas = .11;

  reussir(e) { const ok = Math.random() < this.bas + this.pente * (e.app || 0); e.app = Math.min(1, (e.app || 0) + this.pas); return ok; }
}
const PFC = new CarnetDeFamille();
 
 
const pfTour = (e, p, dt, v = 3) => z2Head(e, p, Math.min(1, dt * v));
/* la culbute : un tour complet autour du ventre */
const pfRoule = e => e.st === 'roule' ? (e.rs || 1) * TAU * (e.ro < .85 ? e.ro / .85 : 1) * (2 - Math.min(1, e.ro / .85)) : 0, pfHaut = e => e.st === 'roule' ? .2 * e.sc * (1 - Math.cos(pfRoule(e))) : 0;
const pfCulbute = e => { e.st = 'roule'; e.ro = 0; e.rs = Math.random() < .5 ? 1 : -1; e.moving = 0; e.jump = 0; e.mouse = 0; };
function pfPoudre(p) { burst(0, p, ECO.si === 3 ? ['#ffffff', '#eaf4ff'] : ECO.si === 2 ? ['#e0892e', '#c9562a', '#f2c14e'] : ['#8fbf5a', '#6f5a40'], 6, .4, 1, .7, .045, 3); }
/* ----- le renardeau : il copie le bond de sa mère, d'abord très mal ----- */
function pfKit(f, dt) {
  if (!f.mom) return false; const m = f.mom; if (f.sc >= 1.32 || m.dead || f.leave || !Z2.foxes.includes(m)) { if (f.sc >= 1.32) { PF.noter('grandit', f.p); if (!m.dead && !f.leave && Z2.foxes.includes(m) && GRD.partir(f, m, 'fox')) return true; } f.mom = null; if (['roule', 'pounce'].includes(f.st)) { f.st = 'sit'; f.t = 2; f.jump = f.mouse = 0; } return false; }
  f.en = Math.max(f.en ?? .6, .5); f.t -= dt; const d = angB(f.p, m.p);
  if (f.st === 'roule') { f.moving = 0; if ((f.ro += dt / 1.15) >= 1) { f.st = 'sit'; f.t = rnd(2.2, 4); } return true; }
  if (f.st === 'pounce') { f.jump += dt / .7; if (!okDeer(_zt.copy(f.p).addScaledVector(f.head, .01).normalize())) f.jump = Math.max(f.jump, .98); else czMove({ p: f.p, h: f.head }, .024, dt); if (f.jump >= 1) { f.jump = 0; f.mouse = 0; pfPoudre(f.p); if (PFC.reussir(f)) { f.st = 'eat'; f.t = 3; PF.noter('kitbond', f.p); } else { pfCulbute(f); PF.noter('kitrate', f.p); } } return true; }
  if (f.st === 'eat') { f.moving = 0; if (f.t <= 0) { f.st = 'sit'; f.t = rnd(4, 9); } return true; }
  if (m.st === 'eat' && m.t > 2 && d < .2) { if (d > .026) { f.st = 'walk'; stepToward(f, m.p, .024, dt, okDeer); } else { f.st = 'eat'; f.t = Math.max(1, m.t - .5); pfTour(f, m.p, 1); } return true; }
  if (d > (m.moving ? .055 : .06)) { f.st = 'walk'; f.moving = 1; if (stepToward(f, m.p, d > .12 ? .036 : .022, dt, okDeer) || f.done) f.done = false; return true; }
  /* le jour, la mère dort : le petit s'endort contre elle, puis s'ennuie */
  if (m.st === 'sleep') { f.pj = (f.pj ?? rnd(3, 8)) - dt; if (f.pj > 14) { f.st = 'sleep'; f.moving = 0; return true; } if (f.pj <= 0) f.pj = rnd(24, 34); if (f.st === 'sleep') { f.st = 'sit'; f.t = 1.5; } }
  if (!['sit', 'walk'].includes(f.st)) f.st = 'sit'; if (f.st === 'walk') { f.st = 'sit'; f.t = rnd(1, 2.4); }
  f.moving = 0; if (f.t > .8) { pfTour(f, m.p, dt, 2); return true; }
  if (f.t <= 0) { const q = randAround(f.p, .03, okDeer, 8); if (q) z2Head(f, q, 1); f.st = 'pounce'; f.jump = 0; f.mouse = 1; if (m.st === 'sit') pfTour(m, f.p, 1); }
  return true; }
/* ----- le faon : trois essais pour tenir debout ----- */
const PFF = [[0, 1], [3.6, 1], [4.3, .3], [4.9, .42], [5.3, 1], [7.4, 1], [8.2, .12], [9, .3], [9.5, 1], [11.4, 1], [12.6, .1], [14, 0], [99, 0]];
const pfPli = t => { let i = 0; while (PFF[i + 1][0] < t) i++; const [a, b] = PFF[i], [c, d] = PFF[i + 1]; return b + (d - b) * clamp((t - a) / (c - a), 0, 1); };
const pfTremble = (e, now) => e.nais === undefined ? 0 : (1 - pfPli(e.nais)) * .085 * Math.sin(now * 23 + e.ph) * clamp((24 - e.nais) / 8, 0, 1);
function pfFaon(e, dt) {
  if (e.pfg) { const f = e.pfg; if (f.nais === undefined || f.nais > 17 || f.dead || e.run > 0 || e.al > 0 || e.adieu || !CZ.walkers.includes(f)) { e.pfg = null; return false; } const d = angB(e.p, f.p); if (d > .054) { e.st = 'walk'; stepToward(e, f.p, .012, dt, e.ok); } else { e.moving = 0; e.st = 'veille'; pfTour(e, f.p, dt); } return true; }
  if (!e.fa || !e.mom) return false; const m = e.mom; if (m.dead || !CZ.walkers.includes(m)) { e.mom = null; e.nais = undefined; return false; }
  if (e.nais !== undefined) { const t0 = e.nais; e.nais += dt; if (e.run > 0 || e.al > 0) { e.nais = undefined; return false; } if (!m.pfg && e.nais < 15) m.pfg = e; for (const t of [5.1, 9.3]) if (t0 < t && e.nais >= t) { pfPoudre(e.p); PF.noter('faontombe', e.p); }
    if (t0 < 14 && e.nais >= 14) { burst(0, e.p, ['#ffe9a0', '#ffd0e0', '#ffffff'], 7, .4, 1.2, 1.1, .035, -.2); PF.noter('faondebout', e.p); }
    e.moving = 0; e.st = 'veille'; if (e.nais > 16 && angB(e.p, m.p) > .05) { e.st = 'walk'; stepToward(e, m.p, .006, dt, e.ok); } if (e.nais > 24) { e.nais = undefined; e.cT = rnd(8, 16); } return true; }
  if (isNight(e.p) || e.run > 0 || e.al > 0 || m.run > 0 || m.st === 'rest' || m.duel) { e.cap = 0; return false; }
  /* des cabrioles autour de la mère */
  e.cT = (e.cT ?? rnd(8, 20)) - dt; const d = angB(e.p, m.p);
  if (e.cap > 0) { e.cap -= dt; e.ca = (e.ca || 0) + dt * 1.15 * (e.cs || 1); _va.crossVectors(m.p, m.head); _vb.copy(m.p).addScaledVector(m.head, .055 * Math.cos(e.ca)).addScaledVector(_va, .055 * Math.sin(e.ca)).normalize(); e.st = 'walk'; if (!e.ok(_vb) && e.cap > 0 && (e.cr = (e.cr || 0) + 1) < 12) { e.cs = -(e.cs || 1); e.ca += .5 * e.cs; e.moving = 0; return true; } if (!e.ok(_vb) || e.cap <= 0) { e.cap = 0; e.cT = rnd(16, 34); e.st = 'graze'; e.t = 3; return true; } stepToward(e, _pfT.copy(_vb), .05, dt, e.ok); return true; }
  if (d > .11) { e.st = 'walk'; stepToward(e, m.p, .017, dt, e.ok); return true; }
  if (e.cT <= 0 && d < .1 && !m.moving) { e.cap = rnd(5, 8); e.cr = 0; e.cs = Math.random() < .5 ? 1 : -1; _va.crossVectors(m.p, m.head); e.ca = Math.atan2(e.p.dot(_va), e.p.dot(m.head)); PF.noter('cabriole', e.p); return true; }
  return false; }
const _pfT = new V3();
/* ----- les louveteaux : la queue de papa, et le premier hurlement ----- */
function pfLouve(w, W, dt) { if (w.adieu > 0) return false; w.pt = (w.pt ?? rnd(2, 6)) - dt;
  if (!w.pj) { if (w.pt > 0) return false; const A = W.filter(o => !o.pup && !(o.adieu > 0) && !o.moving && angB(o.p, w.p) < .16); if (!A.length) { w.pt = 5; return false; } w.pa = pick(A); w.pj = 'va'; w.pt = 9; w.pn = 0; }
  const a = w.pa; if (!a || a.moving || !W.includes(a) || a.adieu > 0) { w.pj = null; w.pt = rnd(6, 12); return false; } _pfT.copy(a.p).addScaledVector(a.head, -.034).normalize(); if (!w.pq) w.pq = new V3();
  if (w.pj === 'va') { w.pq.copy(_pfT); if (angB(w.p, w.pq) < .026) { w.pj = 'guette'; w.pt = rnd(.9, 1.7); w.moving = 0; } else if (stepToward(w, w.pq, .015, dt, okDeer) || w.pt <= 0) { w.pj = 'guette'; w.pt = 1; w.done = false; } }
  else if (w.pj === 'guette') { w.moving = 0; pfTour(w, a.p, dt, 6); if (w.pt <= 0) { w.pj = 'saut'; w.sa = 0; } }
  else if (w.pj === 'saut') { w.moving = 0; const k = w.sa; w.sa += dt / .55; if (k < .8 && angB(w.p, a.p) > .024) w.p.addScaledVector(w.head, dt * .02).normalize(); if (w.sa >= 1) { w.sa = 0; a.agT = 1.6; pfPoudre(w.p); PF.noter('queue', w.p); w.pn++; w.pj = 'fuit'; w.pt = 2.2; const q = z2Away(w, a, .07); w.pq.copy(q && okDeer(q) ? q : w.rs || w.p); } }
  else if (w.pj === 'fuit') { if (stepToward(w, w.pq, .03, dt, okDeer) || w.pt <= 0 || w.done) { w.done = false; if (w.pn < 3) { w.pj = 'va'; w.pt = 9; } else { w.pj = null; w.pt = rnd(18, 30); } } }
  return true; }
function pfHurle(w, dt) { if (!w.pup) { w.hu = 0; return; } w.ht = (w.ht ?? rnd(.8, 1.8)) - dt; if (w.hu > 0) { w.hu -= dt; return; } if (w.ht > 0) return; w.hu = .7 + 1.2 * (w.app || 0); w.ht = w.hu + rnd(.9, 1.7); const ok = PFC.reussir(w); PF.noter(ok ? 'louvhurle' : 'louvcouac', w.p);
  if (!AU || !AU.czF || sndMode === 2 || AU.ctx.state !== 'running') return; const v = .02 * (.35 + .65 * Math.max(0, w.p.dot(_zt.copy(cam.position).normalize()))), t = AU.ctx.currentTime + .04, F = muPan(w.p, AU.czF); if (ok) { tone('sine', 560, 860, t, .7, v, F, { a: .12, glide: .5, vib: 6, vd: 9 }); tone('sine', 860, 640, t + .68, .7, v * .8, F, { a: .06, glide: .6, vib: 6, vd: 9 }); } else { tone('triangle', 520, 900, t, .22, v, F, { a: .03, glide: .18 }); tone('triangle', 1250, 700, t + .24, .16, v * .8, F, { a: .01, glide: .12 }); } }
const pfSaut = w => w.pj === 'saut' ? Math.sin(Math.PI * clamp(w.sa, 0, 1)) : 0;
/* ----- l'ourson : tout comme maman, avec un temps de retard ----- */
 
function pfOurs(b, dt) { const m = b.mere; if (!m) return false; b.t -= dt; b.sc = Math.min(TAILLE.bear * .8, b.sc + TAILLE.bear * dt * .0014); b.chase = 0; const d = angB(b.p, m.p), ok = q => H(q) > -.012 && !polar(q);
  if (b.an !== ECO.year && ECO.si === 0 && ECO.f > .04) { if (b.p.dot(CZ.vc) < .72) { b.fini = 1; return true; } if (m.st !== 'sleep' && !isNight(b.p) && b.st !== 'roule') { b.im = null; b.swipe = b.eatT = 0; GRD.partir(b, m, 'bear'); return true; } }
  if (b.st === 'roule') { b.moving = 0; if ((b.ro += dt / 1.5) >= 1) { b.st = 'walk'; b.im = null; b.t = rnd(1.5, 3); } return true; }
  const va = (p, v, r) => { if (angB(b.p, p) < r) { b.moving = 0; return true; } b.st = 'walk'; if (stepToward(b, p, v, dt, ok) || b.done) b.done = false; return false; };
  if (d > .2) { b.im = null; va(m.p, m.moving ? .024 : .018, .05); return true; }
  if (m.st === 'sleep') { if (b.st === 'sleep' || va(m.p, .012, .044)) { b.st = 'sleep'; b.moving = 0; } return true; } if (b.st === 'sleep') { b.st = 'walk'; b.t = 1; }
  if (b.im && b.im !== m.st) { b.im = null; b.st = 'walk'; b.t = rnd(.3, 1); b.swipe = 0; b.eatT = 0; }
  if (['scratch', 'fish', 'sniff', 'stand'].includes(m.st)) {
    if (!b.im) { if (b.t > 0) { b.moving = 0; return true; } if (!b.but || b.bs !== m.st) { b.bs = m.st; const t = m.st === 'scratch' && m.tree; b.but = t ? offsetDir(t.p, .011, Math.atan2(1, 1) + rnd(0, TAU), new V3()) : m.p.clone().addScaledVector(_va.crossVectors(m.p, m.head), .042).normalize(); if (!ok(b.but)) b.but = m.p.clone().addScaledVector(_va, -.042).normalize(); if (!ok(b.but)) b.but = b.p.clone(); b.bt = 9; }
      if (va(b.but, .013, .008) || (b.bt -= dt) <= 0) { b.im = m.st; b.st = m.st; b.moving = 0; b.t = rnd(1.8, 3.4); b.but = null; PF.noter('imite', b.p); if (m.st === 'fish') b.head.copy(m.head).addScaledVector(b.p, -b.p.dot(m.head)).normalize(); } return true; }
    b.moving = 0; b.st = m.st; b.swipe = Math.max(0, (b.swipe || 0) - dt); if (m.st === 'scratch' && m.tree) pfTour(b, m.tree.p, dt); if (m.st === 'fish') b.eatT = m.eatT > 0 ? m.eatT : 0;
    if (b.t <= 0) { b.t = rnd(2.4, 4.5); if (m.st === 'fish' && !(b.eatT > 0)) b.swipe = .6; if (m.st !== 'sniff' && !(b.eatT > 0) && !PFC.reussir(b)) { pfCulbute(b); pfPoudre(b.p); PF.noter('oursculb', b.p); if (m.st === 'fish') { spawnPart(2, b.p.clone().addScaledVector(b.head, .02).normalize().multiplyScalar(R + .02), b.p, 0, 0, 1, .12, '#fff'); czSfx('plip', b.p); } } }
    return true; }
  b.im = null; b.but = null; _vb.copy(m.p).addScaledVector(m.head, -.05).normalize(); if (d > (m.moving ? .058 : .05)) { va(m.moving && ok(_vb) ? _vb : m.p, d > .1 ? .02 : .0095, .02); if (!b.moving) b.moving = d > .06 ? 1 : 0; b.t = Math.max(b.t, 1); return true; }
  b.moving = 0; b.st = 'walk'; if (b.t <= -4 && Math.random() < dt * .4) { pfCulbute(b); b.t = 3; } return true; }
/* ----- la première plongée des canetons, l'un après l'autre ----- */
function pfCane(fam, dt) { if (fam.kind !== 'duck' || ECO.si > 1) return; const m = fam.mom; if (m.dip > 1.85 && !(fam.pc > 0)) { fam.pc = 6; fam.kids.forEach((k, i) => { k.dd = .7 + i * .38; }); } fam.pc = Math.max(0, (fam.pc || 0) - dt); for (const k of fam.kids) { k.dip = Math.max(0, (k.dip || 0) - dt); if (k.dd > 0 && (k.dd -= dt) <= 0) { k.dip = 1.4; k.rt = PFC.reussir(k) ? 0 : 1; spawnPart(2, k.p.clone().multiplyScalar(R + .01), k.p, 0, 0, .8, .07, '#fff'); if (k === fam.kids[fam.kids.length - 1]) PF.noter('canecole', k.p); } } }
const pfDip = (k, now) => { if (!(k.dip > 0)) return 0; const u = 1 - k.dip / 1.4; return k.rt ? .55 * Math.sin(u * Math.PI) * Math.abs(Math.sin(u * 14)) : 1.5 * Math.sin(Math.PI * u) + .12 * Math.sin(now * 26); };
/* ----- le premier vol des oisillons ----- */
const pfOiM = z3IM(merge([[sph(.026, 9, 7), '#a5764a', M(0, .036, 0, .92, .95, 1.15)], [sph(.02, 8, 6), '#dcb98c', M(0, .034, .012, .9, .95, .9)], [sph(.0185, 9, 7), '#8f6540', M(0, .068, .017)], [sph(.007, 5, 4), '#c89f74', M(.006, .087, .01)], [sph(.006, 5, 4), '#c89f74', M(-.006, .085, .014)], [cone(.0075, .02, 5), '#ffb02e', M(0, .066, .042, 1, 1, .8, Math.PI / 2)], [sph(.0042, 5, 4), '#111111', M(.012, .073, .028)], [sph(.0042, 5, 4), '#111111', M(-.012, .073, .028)], [box(.016, .004, .026), '#6e4c30', M(0, .038, -.034, 1, 1, 1, -.35)], [cyl(.0022, .0022, .018, 4), '#e0912e', M(.009, .008, 0)], [cyl(.0022, .0022, .018, 4), '#e0912e', M(-.009, .008, 0)]]), 6, .006), pfOiL = z3IM(merge([[box(.036, .005, .026), '#7d5738', M(.032, 0, 0)]]), 6, .004), pfOiR = z3IM(merge([[box(.036, .005, .026), '#7d5738', M(-.032, 0, 0)]]), 6, .004);
 
function pfVole(o, q, y, du, arc) { o.st = 'vole'; o.a = o.p.clone(); o.b = q.clone(); o.ya = o.y; o.yb = y; o.u = 0; o.du = du; o.arc = arc; }
function pfReset() { PF.st = {}; PF.O = []; PF.an = -1; PF.on = 1; for (const m of [pfOiM, pfOiL, pfOiR]) m.count = 0; }
function pfSim(dt) { if (!PF.on || MT.play) return; if (Z2.bears.some(b => b.fini)) Z2.bears = Z2.bears.filter(b => !b.fini); PF.vivreOurse(dt); if (AL.on) PF.vivreNids(dt); const chante = Z2.pack && Z2.pack.st === 'howl'; for (const w of Z2.wolves) { if (w.agT > 0) w.agT -= dt; if (!chante) w.hu = 0; } }
function pfFrame(rdt, now) { let i = 0; if (PF.on && !MT.play) for (const o of PF.O) { if (o.st === 'dedans' || i >= 6 || o.p.dot(CZ.vc) < .7 || cfHid(o.p)) continue; o.yv = o.yv === undefined ? o.y : o.yv + (o.y - o.yv) * Math.min(1, rdt * 20); o.fv = (o.fv || 0) + (o.fl - (o.fv || 0)) * Math.min(1, rdt * 9); const v = o.st === 'vole'; _tilt = _roul = 0; czBasis(o.p, czTour(o.p, o.h), o.yv, 1.5 * o.k, v ? .12 + .3 * Math.sin(now * 9 + o.ph) * (1 - o.app) : o.fv * -.12, v ? .3 * (1 - .7 * o.app) * Math.sin(now * 7 + o.ph) : 0, v ? 0 : .5 * Math.sin(czPal(now * .7 + o.ph) * 2.3)); pfOiM.setMatrixAt(i, _zM); const a = o.fv * (.15 + 1.05 * Math.sin(now * 31 + o.ph)) - (1 - o.fv) * 1.25; czWing(pfOiL, i, 1, a, .046, false); czWing(pfOiR, i, -1, a, .046, false); i++; } for (const m of [pfOiM, pfOiL, pfOiR]) { m.count = i; m.instanceMatrix.needsUpdate = true; } }
/* ce qu'on lit en les touchant, et où la balade s'arrête */
const pfKits = () => Z2.foxes.filter(f => f.mom), pfFaons = () => CZ.walkers.filter(e => e.fa && e.mom);
 
 
