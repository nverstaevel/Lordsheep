/* ================= v147 : les vieux =================
   L'âge se voit : le pas raccourcit, la tête descend, on met plus longtemps à se lever. Le troupeau le sait : quand un vieux traîne, quelqu'un s'arrête et l'attend.
   Et un jour calme, celui qui menait va trouver le suivant, nez contre nez. Après, il marche au milieu. */
class AncienDuGroupe extends Systeme {
  t = 0;
  st = {};
  on = 1;
  cd = 20;
  ca = 15;

  constructor() { super('VAG'); }

  recommencer() { this.st = {}; this.cd = 20; }

  vivre(dt) { if (!this.on || MT.play) return; this.cd -= dt; this.ca -= dt; if ((this.t -= dt) > 0) return; this.t = 2; for (const e of [...Z2.flock, ...CZ.walkers, ...Z2.wolves, ...Z2.foxes]) e.vag = e.lamb || e.fa || e.pup || e.kind === 'peng' ? 0 : vgAgeDe(e); for (const k in CXK) if (!CXK[k].j) for (const e of CXK[k].L()) { e.vag = e.petit ? 0 : vgAgeDe(e); if (e.vag > .5 && Math.abs(e.p.dot(CZ.vc)) > .95) cxVu('vgvieux', e); }
    if (this.cd <= 0) this.cd = vgChefs() ? 40 : 6; if (this.ca <= 0) this.ca = vgAttendre() ? 25 : 4; }

  noterVu(s, e) { this.st[s] = (this.st[s] || 0) + 1; cxVu(s, e); }
}
const VAG = new AncienDuGroupe();
/* 0 dans la force de l'âge, 1 très vieux */
const vgAgeDe = e => e.life > 0 && e.ag !== undefined ? clamp((e.ag / e.life - .74) / .2, 0, 1) : e.me && !e.petit && meVieux(e.me) ? .85 : 0;
/* le pas des vieux ; devant le danger on retrouve ses jambes */
function vgPasV(e, v) { return e.vag > 0 && !(e.al > 0) && !(e.run > 0) && e.st !== 'flee' && v < .024 ? v * (1 - .34 * e.vag) : v; }
 
const vgDort = e => e.adieu || e.veil || e.duel || e.broute;
/* passer sa place : un vrai rendez-vous, puis le troupeau suit l'autre */
function vgPasse(k, a, b, fini) { if (vgDort(a) || vgDort(b) || a.cra || b.cra || !caLibre(k, a) || !caLibre(k, b) || angB(a.p, b.p) > .3) return 0; const c = caLance(k, a, 'ami', { o: b, d: 15 }); if (!c) return 0; c.v = 'museau'; c.passe = fini; return 1; }
function vgChefs() {
  for (const hd of new Set(Z2.flock.map(s => s.hd))) { const a = hd && hd.lead; if (!a || a.lamb || !(a.vag > .55) || a.p.dot(CZ.vc) < .3) continue; const L = Z2.flock.filter(s => s.hd === hd && !s.lamb && s !== a && !(s.vag > .15)).sort((x, y) => y.ag - x.ag), b = L[0]; if (b && vgPasse('sheep', a, b, () => { hd.lead = b; hd.l0 = b; b.th3 = a.th3; a.sage = 1; vgDire(a, b); })) return 1; }
  const W = Z2.wolves, a = W[0]; if (a && !a.pup && a.vag > .55 && Z2.pack && Z2.pack.st === 'rest') { const b = W.filter(w => !w.pup && w !== a && !(w.vag > .15)).sort((x, y) => y.ag - x.ag)[0]; if (b && vgPasse('wolf', a, b, () => { const i = W.indexOf(b); if (i < 1 || W[0] !== a) return; W.splice(i, 1); W.splice(0, 1); W.unshift(b); W.push(a); W.forEach((w, j) => { w.id = j; w.rs = null; }); b.sc = 1.08; a.sage = 1; vgDire(a, b); })) return 1; }
  return 0; }
function vgDire(a, b) { VAG.noterVu('vgpasse', a); if (a.me && b.me) ME.noter('👑', `${a.me.n} a laissé sa place à ${b.me.n}. Personne n’a rien dit, tout le monde a compris`, a.me); burst(0, a.p, ['#ffe9a0', '#fff6dc'], 9, .4, 1, 1.4, .02, -.1); }
/* attendre celui qui traîne */
function vgAttend(k, e, o, c, q, dt) { if (!o || o.dead || o.adieu || angB(o.p, e.p) < .062 || c.t > 13) { if (c.t > 2.5 && o && angB(o.p, e.p) < .08) VAG.noterVu('vgattend', e); return true; } q.ny = q.y = cxVers(e, o) * .95; q.hd = q.h = -.15 + .05 * Math.sin(c.t * 1.6); return false; }
function vgAttendre() { for (const [k, M, sys] of [['sheep', Z2.flock, 0], ['deer', CZ.walkers.filter(e => e.kind === 'deer'), 0], ...Object.keys(CXK).filter(k => !CXK[k].j && k !== 'bear').map(k => [k, CXK[k].L(), 1])]) for (const o of M) { if (!(o.vag > .45) || o.lamb || o.fa || o.p.dot(CZ.vc) < .8 || vgDort(o)) continue; const G = M.filter(x => x !== o && x.hd === o.hd && x.hc === o.hc && !x.lamb && !x.fa && !x.petit); if (G.length < 2) continue; const n = nearestIn(G, o.p, .3, () => true); if (!n || angB(n.p, o.p) < .085) continue;
    if (sys) { if (cxLib(k, n, 3)) { const c = cxLance(k, n, 'attend', { o2: null }); if (c) { c.vx = o; return 1; } } } else if (!n.cra && caLibre(k, n)) { const c = caLance(k, n, 'attend', {}); if (c) { c.vx = o; return 1; } } } return 0; }
Object.assign(CAD_, { attend: 14 }); Object.assign(CXD, { attend: 14 }); Object.assign(CADIT, { attend: 'attend celui qui traîne' });
VAG.brancher();
