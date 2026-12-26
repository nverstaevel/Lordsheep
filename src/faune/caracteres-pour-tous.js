/* ================= v145 : des caractères pour tous =================
   Moutons, cerfs, loups et renards avaient déjà leurs envies. Voici celles des éléphants, des girafes, des kangourous, des capybaras, des bœufs musqués, des loups blancs et de l'ours.
   Une seule couche pour tous : quand rien ne presse, l'envie prend la bête par la main ; dès que son troupeau file, elle la lâche. */
const CXS = (S, m) => { const g = S.C.geometry, h = S.H.geometry; g.boundingBox || g.computeBoundingBox(); h.boundingBox || h.computeBoundingBox(); return [g.boundingBox.max.x * .9, S.hz + h.boundingBox.max.z]; };
const CXK = {
  eleph: { L: () => SV.on && SV.G ? SV.G.M : [], v: .013, f: .06, w: () => [.2, .74], ok: q => okEl(q) }, girafe: { L: () => KN.on && KN.G ? KN.G.M : [], v: .011, w: () => [.12, 0], ok: q => okEl(q), non: ['museau', 'repos'] },
  kangourou: { L: () => OZ.on && OZ.K ? OZ.K.M : [], v: .016, f: .075, w: () => [.085, .3], ok: q => ozOk(q) }, capybara: { L: () => JG.on && JG.C ? JG.C.M.filter(m => !(m.eau > .1)) : [], v: .007, w: () => CXS(jgQd.cap), ok: q => jgOk(q) },
  boeufmusque: { L: () => TU.on && TU.M ? [...TU.M.L, ...TU.M.V] : [], v: .008, w: m => CXS(m.petit ? tuQd.muv : tuQd.mus), ok: q => H(q) > LAND + .01 }, loupblanc: { L: () => TU.on && TU.W ? TU.W.L : [], v: .013, w: () => CXS(tuQd.lar), ok: q => H(q) > LAND + .01 },
  bear: { L: () => Z2.bears.filter(b => !b.mere), v: .008, w: () => [.15, .36], ok: q => okRun(q) } };
class CaracteresPourTous extends Systeme {
  n = {};
  t = 0;
  on = 1;

  constructor() { super('CXA'); }

  recommencer() { this.n = {}; }

  vivre(dt) { this.t += dt; if (!this.on || !ME.on || MT.play) return;
  for (const k in CXK) { const K = CXK[k], L = K.L(); if (!L.length) continue; const m = _cxA.set(0, 0, 0); for (const e of L) m.add(e.p); m.normalize(); const cen = K.cen = (K.cen || new V3()).copy(m);
    for (const e of L) { const c = e.cax, q = e.cxp || (e.cxp = e.p.clone()), d = angB(q, e.p) / Math.max(dt, .001); e.cxv = (e.cxv || 0) + (Math.min(d, .2) - (e.cxv || 0)) * Math.min(1, dt * 1.6);
      if (c) { /* sa vie l'appelle ailleurs : on la laisse filer, d'où elle est */ c.bad = e.cxv > (K.f || K.v * 2.6) ? c.bad + dt : Math.max(0, c.bad - dt); if (c.bad > .5 || angB(q, e.p) > .06 || (K.j ? e.mom && angB(e.mom.p, q) > .18 : k !== 'bear' && angB(cen, q) > .24) || e.p.dot(sunDir) < -.05 || WX.entrer(e.p, 'blizzard') || k === 'capybara' && e.eau > .1 || k === 'bear' && !['walk', 'stand', 'sniff'].includes(e.st)) { if (angB(q, e.p) < .06) e.p.copy(q); cxFin(e); } else { e.p.copy(q); const h = cxTete(e); if (c.h) h.copy(c.h); cxTient(k, e, dt); if (e.cax) { (c.h = c.h || new V3()).copy(h); if (k === 'kangourou') { e.saut = e.moving; e.but = e.moving ? 'bond' : c.q.co ? 'couche' : c.k === 'guette' || c.k === 'contemple' ? 'guet' : 'x'; } } } q.copy(e.p); continue; }
      q.copy(e.p); if (!e.me && !K.j || e.p.dot(CZ.vc) < .8) continue; if (e.cxr === undefined) e.cxr = rnd(5, 45); if ((e.cxr -= dt) > 0) continue; e.cxr = rnd(5, 12); const n = caNom(e); if (!n && !K.j || !cxLib(k, e)) continue; let x = n ? pick(e.vag > .4 ? ['repos', 'contemple', 'blotti', 'plante'] : CXE[n]) : ''; if (K.j || e.petit) x = ptQuoi(k, e); cxLance(k, e, x); } } }

  relire(L) { for (const o of L) { const e = o.o && o.o.cax ? o.o : null; if (e && e.cax.ph) o.t = cap(CADIT[e.cax.k] || o.t); } }

  compterVies(a) { for (const k in CXK) for (const e of CXK[k].L()) if (e.cax && e.cax.ph && e.p.dot(CZ.vc) > .3) a(CXK[k].es || k, e.p, 7, e); }
}
const CXA = new CaracteresPourTous();
const _cxA = new V3(), _cxB = new V3(), CXD = { ami: 14, blotti: 20, frotte: 11, contemple: 13, guette: 7, gambade: 7, repos: 18, plante: 10, appelle: 6 };
/* chaque caractère, traduit : ce que tout le monde sait faire */
const CXE = { curieux: ['guette', 'ami', 'frotte'], prudent: ['guette', 'guette', 'ami'], gourmand: ['frotte', 'repos'], reveur: ['contemple', 'contemple', 'repos'], tetu: ['plante', 'frotte'], joueur: ['gambade', 'gambade', 'ami'], calme: ['repos', 'ami'], matinal: ['contemple', 'frotte'], frileux: ['blotti', 'repos'], bavard: ['appelle', 'ami'], patient: ['repos', 'contemple'], distrait: ['guette', 'plante'], solitaire: ['contemple', 'frotte'], tendre: ['ami', 'ami', 'blotti'] };
const cxTete = e => e.h && e.h.isVector3 ? e.h : e.head, cxW = (k, e, i) => CXK[k].w(e)[i] * (e.sc || 1) / R;
const cxLib = (k, e, x = 1.4) => !e.cax && (e.me || CXK[k].j) && !e.cra && !(e.al > 0) && !(e.run > 0) && !(e.z3) && !(e.rg && e.rg.rn) && (e.cxv || 0) < CXK[k].v * x && !e.jeu && !e.bar && !e.tete && !e.ea && !e.et && e.p.dot(sunDir) > .02 && !(k === 'bear' && !['walk', 'stand', 'sniff'].includes(e.st)) && !WX.entrer(e.p, 'blizzard') && !z3Rain(e.p);
function cxPlace(k, e, o, v, out) { const h = cxTete(o); if (v === 'museau') return out.copy(o.p).addScaledVector(h, (cxW(k, e, 1) + cxW(k, o, 1)) * .97).normalize(); _cxA.crossVectors(o.p, h).normalize(); if (_cxA.dot(e.p) < 0) _cxA.negate(); return out.copy(o.p).addScaledVector(_cxA, cxW(k, e, 0) + cxW(k, o, 0)).normalize(); }
function cxLance(k, e, quoi, o) { const K = CXK[k], c = { k: quoi, b: k, t: 0, ph: 0, d: CXD[quoi] * rnd(.85, 1.15), s: Math.random() < .5 ? -1 : 1, q: {}, p: e.p.clone(), b0: e.but, sa: e.saut, bad: 0, ...o };
  if ((K.non || []).includes(quoi)) return null;
  if (['ami', 'blotti', 'appelle'].includes(quoi) && !c.o) { c.o = caAmi(k, e); if (!c.o || angB(c.o.p, e.p) > .22 || !cxLib(k, c.o, 2.6)) return null; }
  if (quoi === 'ami' && !c.sec) c.v = c.v || pick(['cote', 'beche', 'museau'].filter(v => !(K.non || []).includes(v)));
  if (quoi === 'frotte') { const t = c.o2 = toArbre(e); if (!t) return null; _cxA.copy(e.p).addScaledVector(t.p, -e.p.dot(t.p)).normalize(); c.g = t.p.clone().addScaledVector(_cxA, .07 * trunkS(t) / R + cxW(k, e, 0) * 1.03).normalize(); if (!cxSol(k, e, c.g)) return null; c.dx = new V3().crossVectors(c.g, _cxA).normalize().multiplyScalar(c.s); c.ar = _cxA.clone(); }
  if (quoi === 'gambade') { c.c = e.p.clone(); c.a = rnd(0, TAU); }
  if (quoi === 'imite') { c.m = ptPar(k, e); if (!c.m || angB(c.m.p, e.p) > .16) return null; }
  e.cax = c; CXA.n[k + ':' + quoi] = (CXA.n[k + ':' + quoi] || 0) + 1; return c; }
function cxFin(e) { const c = e.cax; if (!c) return; e.cax = null; if (c.o && c.o.cax && c.o.cax.o === e) cxFin(c.o); if (c.b === 'kangourou') { e.but = c.b0; e.saut = 0; } e.moving = 0; if (c.b === 'eleph' || c.b === 'bear' && e.st === 'walk') e.tg = null; e.cxr = rnd(30, 70) * (CF7.fol && CF7.fol.p === e.p ? .35 : 1); }
/* un pas, tête la première, en contournant ce qui gêne ; vrai quand on y est */
const cxSol = (k, e, q) => CXK[k].ok(q) || !CXK[k].ok(e.p) && H(q) > LAND + .004, cxPris = (e, c, q) => !cxSol(c.b, e, q) || c.o && c.o.p.dot(q) > Math.cos((cxW(c.b, e, 0) + cxW(c.b, c.o, 0)) * .9) && c.o.p.dot(q) > c.o.p.dot(e.p) || COL.O.some(o => o.k !== 'n' && o.o !== c.o2 && o.o !== e && o.p.dot(q) > Math.cos(o.r + cxW(c.b, e, 0) * .9) && o.p.dot(q) > o.p.dot(e.p));
function cxPas(e, c, q, v, dt) { const a = angB(e.p, q); if (a < .0012) return true; const h = cxTete(e), D = new V3().copy(q).addScaledVector(e.p, -q.dot(e.p)).normalize(), S = new V3().crossVectors(e.p, D), P = new V3(); let ok = 0; for (const w of [0, .7 * c.s, -.7 * c.s, 1.4 * c.s, -1.4 * c.s]) { _cxB.copy(D).multiplyScalar(Math.cos(w)).addScaledVector(S, Math.sin(w)); P.copy(e.p).addScaledVector(_cxB, Math.min(.012, a)).normalize(); if (!cxPris(e, c, P)) { ok = 1; break; } } if (!ok) { c.mur = 1; return true; }
  D.copy(_cxB); const u = h.dot(D); cxTour(e, D, dt * 3.2); if (u < .2 && a > .004) return false; e.p.addScaledVector(D, Math.min(a, v * dt * Math.max(.35, u))).normalize(); h.addScaledVector(e.p, -h.dot(e.p)).normalize(); e.moving = 1; return a < .003; }
/* le même pas, sans tourner : les derniers centimètres */
function cxGlisse(e, q, v, dt) { const a = angB(e.p, q); if (a < 1e-5) return; e.p.lerp(q, Math.min(1, v * dt / a)).normalize(); const h = cxTete(e); h.addScaledVector(e.p, -h.dot(e.p)).normalize(); }
function cxTour(e, d, k) { const h = cxTete(e); _cxA.copy(d).addScaledVector(e.p, -d.dot(e.p)).normalize(); if (h.dot(_cxA) < -.98) h.addScaledVector(_cxB.crossVectors(e.p, h), .15); h.lerp(_cxA, Math.min(1, k)).addScaledVector(e.p, -h.dot(e.p)).normalize(); if (e.head && e.h && e.head !== h && e.h === h && e.head.isVector3) e.head.copy(h); }
const cxVers = (e, o) => { _cxA.copy(o.vp || o.p).addScaledVector(e.p, -(o.vp || o.p).dot(e.p)).normalize(); const h = cxTete(e); return clamp(Math.atan2(_cxA.dot(_cxB.crossVectors(e.p, h)), _cxA.dot(h)), -1.2, 1.2); };
const cxVu = (s, e) => { if (e.p.dot(CZ.vc) < .95 || CAR.vus[s] > CAR.t - 90) return; CAR.vus[s] = CAR.t; CZ.evenement(s, e.p); z2See(s, e.p); };
function cxTient(k, e, dt) { const c = e.cax, K = CXK[k], v = K.v, q = c.q; q.hd = 0; q.ny = 0; q.co = 0; q.rl = 0; q.pi = 0; q.g = 0; c.t += dt; e.moving = 0; const t = c.t;
  const va = (p, vv = v) => { if (c.ph) return true; if (cxPas(e, c, p, vv, dt) || t > 16) { if (angB(e.p, p) > .012) { cxFin(e); return false; } c.ph = 1; c.t = 0; e.moving = 0; } return false; };
  if (c.k === 'rencontre') { if (greTient(k, e, c, dt, q)) return cxFin(e); }
  else if (c.k === 'contemple') { c.ph = 1; _cxB.copy(sunDir).addScaledVector(e.p, .2); cxTour(e, _cxB.clone(), dt * 2); q.hd = -.22 - .05 * Math.sin(t * .7); q.ny = .1 * Math.sin(t * .4); cxVu('cxreve', e); }
  else if (c.k === 'defi') { c.ph = 1; if (lzDefi(k, e, c, dt, (p, vv) => cxPas(e, c, p, vv, dt), p => cxTour(e, p, dt * 2.5))) return cxFin(e); }
  else if (c.k === 'attend') { c.ph = 1; if (vgAttend(k, e, c.vx, c, q, dt)) return cxFin(e); }
  else if (c.k === 'imite') { PTI.imiter(k, e, c, dt, q); if (e.cax !== c) return; }
  else if (c.k === 'chute') ptChute(k, e, c, dt, q);
  else if (c.k === 'guette') { c.ph = 1; q.hd = -.28; q.ny = [.9, -.9, .4, -.8, .7, 0][Math.floor(t / 1.2) % 6] * c.s; }
  else if (c.k === 'plante') { c.ph = 1; q.hd = Math.sin(t * 1.3) > .9 ? .35 : -.05; }
  else if (c.k === 'repos') { c.ph = 1; q.co = 1; q.hd = .05 + .05 * Math.sin(t * 5); q.ny = .3 * Math.sin(t * .35); }
  else if (c.k === 'gambade') { c.ph = 1; c.a += dt * 1.5 * c.s; offsetDir(c.c, cxW(k, e, 0) * 3.2 + .012, c.a, _cxA); const but = _cxA.clone(); if (cxPas(e, c, but, v * 2.3, dt) && c.mur) { c.mur = 0; c.s = -c.s; c.c.copy(e.p); if ((c.nm = (c.nm || 0) + 1) > 4) return cxFin(e); } q.g = 1; q.hd = -.12 + .25 * Math.sin(t * 6); q.ny = .3 * Math.sin(t * 4); if (e.petit || t > 2) cxVu('cxjoue', e); }
  else if (c.k === 'frotte') { if (!va(c.g)) return; _cxB.copy(c.dx); cxTour(e, _cxB.clone(), dt * 2.4); const u = Math.sin(t * 4.2) * (Math.sin(t * .9) > -.35 ? 1 : 0); if (t > .6) cxGlisse(e, _cxB.copy(c.g).addScaledVector(c.dx, cxW(k, e, 0) * .22 * u).normalize().clone(), .03, dt); const cote = Math.sign(_cxA.crossVectors(e.p, cxTete(e)).dot(c.ar)) || 1; q.rl = -cote * (.06 + .035 * u) * Math.min(1, t); q.hd = -.1 + .15 * u; if (c.o2.dead) return cxFin(e); if (Math.abs(u) > .9) { c.o2.shk = Math.max(c.o2.shk || 0, k === 'eleph' || k === 'bear' ? .5 : .22); if (Math.random() < dt * 5) burst(0, e.p, ['#a9855a', '#d8c7a8'], 1, .5, .7, .9, .016, 1.6); } if (t > 1.5) cxVu('toufrotte', e); }
  else if (c.k === 'appelle') { c.ph = 1; cxTour(e, c.o.p, dt * 2.5); q.hd = -.1 - .5 * rnBosse(t, .3, .7, 1.5, 2); if (!c.sec && !c.rep && t > 2.6) { c.rep = 1; if (cxLib(k, c.o)) cxLance(k, c.o, 'appelle', { o: e, sec: 1, d: 3.6 }); } if (!c.cri && t > .7) { c.cri = 1; if (k === 'eleph') { czSfx('grunt', e.p); e.bar = 0; } } }
  else { const o = c.o; if (c.sec) { if (!o.cax || o.cax.o !== e) return cxFin(e); q.ny = cxVers(e, o) * .8; q.hd = .02; if (o.cax.ph) { if (c.k === 'blotti') q.co = 1; else if (o.cax.v === 'museau') { cxTour(e, o.p, dt * 2); q.ny = 0; q.hd = .05 + .06 * Math.sin(t * 2.1); } else q.hd = Math.sin(t * .8 + 2) > -.2 ? .25 + .06 * Math.sin(t * 8.3) : -.05; } }
    else { if (!o.cax && !c.lie) { c.lie = 1; if (!cxLib(k, o, 3) || !cxLance(k, o, c.k, { o: e, sec: 1, d: 60 })) return cxFin(e); o.cax.ph = 1; } if (!o.cax || o.cax.o !== e) return cxFin(e);
      let vv = c.k === 'blotti' ? 'cote' : c.v, cib = cxPlace(k, e, o, vv, new V3()); if (!cxSol(k, e, cib) && vv === 'museau') cib = cxPlace(k, e, o, vv = c.v = 'cote', cib); if (!cxSol(k, e, cib)) return cxFin(e); if (!c.ph) { va(cib, v * 1.35); if (e.cax !== c) return; if (angB(e.p, cib) < .0045) { c.ph = 1; c.t = 0; e.moving = 0; } if (!c.ph) return; }
      if (t < 9) cxGlisse(e, cib, .01, dt); if (c.passe && t > 5) { const f = c.passe; c.passe = 0; f(); } if (vv === 'museau') { cxTour(e, o.p, dt * 2.4); q.hd = .04 + .06 * Math.sin(t * 2.6); q.tr = 1; if (t > 1.2) cxVu('toumuseau', e); } else { _cxB.copy(cxTete(o)).multiplyScalar(vv === 'beche' ? -1 : 1); cxTour(e, _cxB.clone(), dt * 2.4); q.ny = cxVers(e, o) * .85; if (c.k === 'blotti') { q.co = 1; if (t > 2) cxVu('cxblotti', e); } else { q.hd = Math.sin(t * .8) > -.3 ? .25 + .07 * Math.sin(t * 9) : -.05; q.tr = 1; if (t > 2) cxVu(vv === 'beche' ? 'toubeche' : 'caramis', e); } } } }
  if (e.cax === c && c.t > c.d + (c.k === 'imite' ? 12 : 0) && (c.ph || c.t > 17)) cxFin(e); }
/* la pose, par-dessus ce que l'espèce sait déjà faire */
function cxO(m, o) { const q = m.cax.q; if (q.rl) _roul += q.rl; if (q.pi) _tilt += q.pi; return Object.assign({}, o, { hd: .1 + (q.hd || 0), ny: q.ny, co: q.co ? 1 : 0, ga: q.g ? 1 : 0, ta: 0, up: 0, br: 0, gr: 0 }); }
/* pendant une envie, on tient sa place : les voisins s'écartent, pas elle */
function cxGarde(a) { for (const k in CXK) for (const e of CXK[k].L()) if (e.cax) { if (a) (e.cxs = e.cxs || new V3()).copy(e.p); else if (e.cxs) e.p.copy(e.cxs); } }
CXA.brancher();
