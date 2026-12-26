/* ================= v167 : grandir =================
   Les petits d'une même portée s'invitent, se poursuivent, se renversent ; on apprend à chasser en jouant. Puis un matin le jeune touche une dernière fois le museau de sa mère, s'en va, s'arrête, se retourne. Il part quand même. */
class Grandir extends Systeme {
  on = 1;
  cd = 6;
  st = {};

  constructor() { super('GRD'); }

  recommencer() { this.st = {}; this.cd = 6; }

  vivre(dt) { if (!this.on || MT.play) return; if ((this.cd -= dt) <= 0) this.cd = grCherche() ? 20 : 3; for (const M of [Z2.foxes, Z2.wolves, Z2.bears]) for (const e of M) if (e.rg && e.rg.rn && e.rg.rn.gr && !e.gr_l && !e.gr_g) grLache(e); }

  relire(L) { for (const o of L) { const e = o.o; if (!e) continue; if (e.gr_l) o.t = e.gr_l.ph === 'salut' ? 'Les coudes au sol, la queue en l’air : « on joue ? »' : e.gr_l.ph === 'corps' ? 'Deux petits se renversent pour rire' : 'Attrape-moi si tu peux'; else if (e.gr_g) o.t = e.gr_g.ph === 'museau' ? 'Une dernière fois, nez contre nez' : e.gr_g.ph === 'regarde' ? 'Il se retourne, une fois' : 'Il est grand maintenant. Il s’en va'; } }

  signaler(L) { for (const M of [Z2.foxes, Z2.bears, Z2.wolves]) for (const e of M) if (e.gr_g || e.gr_l && e.gr_l.a === e) L.push({ k: grEsp(e), p: e.p, d: 13, w: e.gr_g ? 30 : 16 }); }

  compterVies(a) { for (const [k, M] of [['fox', Z2.foxes], ['bear', Z2.bears], ['wolf', Z2.wolves]]) for (const e of M) if (e.gr_g || e.gr_l) a(k, e.p, e.gr_g ? 14 : 9, e); }

  noter(k, p) { this.st[k] = (this.st[k] || 0) + 1; CZ.evenement(k, p); z2See(k, p); }

  finirLutte(u) { for (const e of [u.a, u.b]) { e.gr_l = null; grLache(e); e.moving = 0; if (u.k === 'fox') { e.st = 'sit'; e.t = rnd(2, 5); } else { e.pt = rnd(10, 20); e.pj = null; } } this.cd = rnd(14, 26); }

  /* rend vrai tant que le jeu tient la bête */
  lutte(e, dt) { const u = e.gr_l, a = u.a, b = u.b; if (!this.on || grPart(a) || grPart(b) || u.k === 'fox' && !(Z2.foxes.includes(a) && Z2.foxes.includes(b)) || u.k === 'wolf' && !(Z2.pack && Z2.pack.st === 'rest' && Z2.wolves.includes(a) && Z2.wolves.includes(b)) || z3Rain(a.p) || u.tot > 45) { this.finirLutte(u); return false; } if (e !== a) return true;
  u.t += dt; u.tot = (u.tot || 0) + dt; a.moving = b.moving = 0; if (u.k === 'fox') { a.st = b.st = 'sit'; a.t = b.t = 2; } const d = angB(a.p, b.p), V = s => { u.ph = s; u.t = 0; }, S = u.k === 'fox' ? .03 : .034;
  if (u.ph === 'va') { grPose(a, u.k, { h: .1, y: 0, tp: .4 }); grPose(b, u.k, { h: -.05, y: 0 }); pfTour(b, a.p, dt, 3); if (d < S * 1.6 || u.t > 8) V('salut'); else { if (u.k === 'fox') a.st = 'walk'; stepToward(a, b.p, .022, dt, grOk); if (a.done) { a.done = false; V('salut'); } } }
  /* le salut : les coudes au sol, le derrière en l'air, la queue qui bat */
  else if (u.ph === 'salut') { pfTour(a, b.p, dt, 6); pfTour(b, a.p, dt, 6); const s = Math.min(1, u.t * 3); grPose(a, u.k, { h: .35 * s, y: .2 * Math.sin(u.t * 7), sal: s, tp: .7 }); grPose(b, u.k, { h: -.1, y: .5 * Math.sin(u.t * 2.4) }); if (u.t > 1.5) { V('course'); const q = randAround(b.p, .07, q => grOk(q) && angB(q, a.p) > .05, 20); u.q = q; if (!q) V('corps'); } }
  else if (u.ph === 'course') { if (u.k === 'fox') a.st = b.st = 'walk'; if (stepToward(b, u.q, .046, dt, grOk) || b.done) { b.done = false; } _gr1.copy(b.p).addScaledVector(b.head, -S).normalize(); stepToward(a, angB(a.p, b.p) > S * 1.3 ? b.p : _gr1, .05, dt, grOk); a.done = false; a.moving = b.moving = 1; grPose(a, u.k, { g: 1, h: .1, y: 0, tp: .5 }); grPose(b, u.k, { g: 1, h: -.1, y: .3 * Math.sin(u.t * 6), tp: .5 }); if (angB(b.p, u.q) < .012 || u.t > 3) V('corps'); }
  /* corps à corps : l'un debout, l'autre sur le dos, et l'on échange */
  else if (u.ph === 'corps') { if (d > S) stepToward(a, b.p, .03, dt, grOk); a.done = false; pfTour(a, b.p, dt, 8); pfTour(b, a.p, dt, 8); const w = Math.sin(u.t * 8.5); grPose(a, u.k, { h: .35 + .3 * w, y: .7 * Math.sin(u.t * 5.1), sal: -.7 * Math.max(0, w) }); grPose(b, u.k, { h: -.2 - .3 * w, y: -.7 * Math.sin(u.t * 5.1 + .6), dos: Math.min(1, u.t * 1.6) * clamp((3.2 - u.t) * 2, 0, 1) }); if (Math.random() < dt * 5) pfPoudre(b.p); if (!u.dit) { u.dit = 1; this.noter('luttejeu', a.p); } if (u.t > 3.3) { a.app = Math.min(1, (a.app || 0) + .06); b.app = Math.min(1, (b.app || 0) + .06); if (++u.n >= u.m) { this.finirLutte(u); return true; } u.a = b; u.b = a; V('salut'); } }
  return true; }

  partir(e, m, k) { if (e.gr_g || !m || !this.on) return false; if (e.gr_l) this.finirLutte(e.gr_l); e.gr_g = { ph: 'museau', t: 0, m, k, tot: 0 }; return true; }
}
const GRD = new Grandir();
const _gr1 = new V3(), _gr2 = new V3();
 
const grEsp = e => Z2.wolves.includes(e) ? 'wolf' : e.mere || Z2.bears.includes(e) ? 'bear' : 'fox';
/* une pose qui passe par-dessus la vie ordinaire, avec le squelette des petits riens */
function grPose(e, b, q) { if (!e.rg) return; let G = e.rg.rn; if (!G || !G.gr) { if (G) return; G = e.rg.rn = { k: 'jeu', gr: 1, b, e, t: 0, d: 99, q: {}, tete: 0, s: 1, fr: -9, nz: new V3(), M: new THREE.Matrix4(), gen: 0, g: 'lutte' }; } G.q = q; return G; }
function grLache(e) { if (e.rg && e.rg.rn && e.rg.rn.gr) e.rg.rn = null; }
const grOk = okDeer, grPart = e => e.adieu > 0 || e.dead || e.al > 0 || e.run > 0;
/* ----- la lutte pour rire ----- */
function grCherche() { const P = [Z2.foxes.filter(f => f.mom && ['sit', 'walk'].includes(f.st)), Z2.pack && Z2.pack.st === 'rest' ? Z2.wolves.filter(w => w.pup && w.pj !== 'saut') : []]; for (const L of P) for (const a of L) for (const b of L) if (a !== b && !a.gr_l && !b.gr_l && !a.gr_g && !b.gr_g && a.rg && b.rg && !a.rg.rn && !b.rg.rn && !grPart(a) && !grPart(b) && a.p.dot(CZ.vc) > .8 && angB(a.p, b.p) < .14) { const u = { a, b, k: grEsp(a), ph: 'va', t: 0, n: 0, m: 2 + Math.floor(Math.random() * 2) }; a.gr_l = b.gr_l = u; a.pj = b.pj = null; return 1; } return 0; }
 
 
/* ----- le départ ----- */
 
function grFinDepart(e) { const g = e.gr_g; e.gr_g = null; grLache(e); if (!g) return; const n = e.me ? e.me.n : null; ME.noter(MEI[g.k].e, n ? `${n} est parti${meE(e.me)} vivre sa vie.` : `Un jeune ${g.k === 'fox' ? 'renard' : g.k === 'bear' ? 'ours' : 'loup'} est parti vivre sa vie. Il s’est retourné une fois.`, e.me);
  if (g.k === 'fox') { e.mom = null; e.hc = e.p.clone(); e.st = 'sit'; e.t = 3; e.tg = null; } else if (g.k === 'bear') e.fini = 1; else { const W = Z2.wolves, i = W.indexOf(e); if (i > 0 && W.length > 2) { W.splice(i, 1); W.forEach((x, j) => { x.id = j; x.rs = null; }); if (e.me) { e.me.mo = undefined; } } } }
function grDepart(e, dt) { const g = e.gr_g, m = g.m; g.t += dt; g.tot += dt; if (m.dead || g.k === 'fox' && !Z2.foxes.includes(m) || g.tot > 120) { grFinDepart(e); return false; } if (grPart(e)) { grLache(e); return false; } const V = s => { g.ph = s; g.t = 0; }, marche = (q, v) => { e.st = 'walk'; const r = stepToward(e, q, v, dt, grOk); const f = r || e.done; e.done = false; return f; }, pas = g.k === 'bear' ? .012 : .016;
  if (g.ph === 'museau') { if (angB(e.p, m.p) > (g.k === 'bear' ? .06 : .034) && g.t < 14 && !g.pr) { marche(m.p, pas); return true; } if (!g.pr) { g.pr = 1; g.t = 0; } e.moving = 0; e.st = g.k === 'fox' ? 'sit' : 'walk'; if (e.t !== undefined) e.t = 2; pfTour(e, m.p, dt, 3); RGA.poserEn(e.p, 1, e, 2); grPose(e, g.k, { h: .1 + .08 * Math.sin(g.t * 2.2), y: .15 * Math.sin(g.t * 1.4) }); if (g.t > 4) { grLache(e); g.q = null; for (let i = 0; i < 40 && !g.q; i++) { const q = randAround(e.p, .5, grOk, 6); if (q && angB(q, m.p) > .3) { let ok = 1; for (let j = 1; j < 9 && ok; j++) if (!grOk(_gr2.copy(e.p).lerp(q, j / 9).normalize())) ok = 0; if (ok || i > 30) g.q = q; } } if (!g.q) { grFinDepart(e); return false; } V('part'); } return true; }
  if (g.ph === 'part') { const f = marche(g.q, pas * .8); if (angB(e.p, m.p) > .15 || f || g.t > 16) { V('regarde'); GRD.noter('departregard', e.p); } return true; }
  if (g.ph === 'regarde') { e.moving = 0; e.st = g.k === 'fox' ? 'sit' : 'walk'; if (e.t !== undefined) e.t = 2; pfTour(e, m.p, dt, 2.4); RGA.poserEn(e.p, 1, e, 2); grPose(e, g.k, { h: -.2, y: .08 * Math.sin(g.t) }); if (g.t > 4.2) { grLache(e); V('loin'); } return true; }
  let f = marche(g.q, pas); if (f && angB(e.p, m.p) < .28 && (g.nq = (g.nq || 0) + 1) < 8) { const q = randAround(e.p, .3, q => grOk(q) && angB(q, m.p) > angB(e.p, m.p) + .06, 30); if (q) { g.q = q; f = false; } } if (f || g.t > 45 || e.p.dot(CZ.vc) < .7) { if (e.p.dot(CZ.vc) < .8 || f) { GRD.noter('departloin', e.p); grFinDepart(e); return false; } if (g.t > 45) { grFinDepart(e); return false; } } return true; }
/* au crochet des trois boucles */
function grTient(e, dt) { if (e.gr_g) return grDepart(e, dt); if (e.gr_l) return GRD.lutte(e, dt); return false; }
/* le salut et le dos se lisent dans l'assiette du corps */
function grVif(G, r, rdt) { const q = G.q; if (q.sal) { r.gr_s = (r.gr_s || 0) + (q.sal - (r.gr_s || 0)) * Math.min(1, rdt * 9); } else r.gr_s = (r.gr_s || 0) * Math.max(0, 1 - rdt * 7); if (Math.abs(r.gr_s) > .01) _tilt += .5 * r.gr_s; r.gr_d = (r.gr_d || 0) + ((q.dos || 0) - (r.gr_d || 0)) * Math.min(1, rdt * 7); if (r.gr_d > .01) _roul += 1.9 * r.gr_d + .15 * r.gr_d * Math.sin(SOUF.value * 9); }
GRD.brancher();
