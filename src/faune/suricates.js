/* ================= Les suricates : qui monte la garde ? (Clutton-Brock, Bednekoff) =================
   Pas de tour de rôle ni de chef. Chacun suit deux règles : quand j'ai le ventre plein et que personne ne veille, je monte ; quand j'ai faim, je descends.
   La relève en découle. Avec une sentinelle qui voit loin, les autres creusent tranquilles ; sans elle, chacun lève la tête sans arrêt. */
class Suricate extends Animal {}
class Sentinelles {
  n = SUR_TELEPHONE ? 7 : 9;
  petits = 2;
  faim = 110;
  trouve = .15;
  garde = .9;
  assez = .42;
  voit = .2;
  seul = .085;
  tour = 48;

  menace(C) { const R0 = C.guard && C.guard.st === 'guard' ? this.voit : this.seul, E = betes.eagle; if (E && E.alt > .25 && ['soar', 'dive', 'climb', 'fish'].includes(E.st) && E.p.dot(C.f) > Math.cos(E.prey && E.prey.suri ? R0 * 1.6 : R0 * .8)) return { p: E.p, k: 'e' };
  for (const x of [...betes.foxes.filter(f => f.st !== 'sleep'), ...betes.wolves.filter(w => w.moving)]) if (x.p.dot(C.f) > Math.cos(R0)) return { p: x.p, k: 'f' }; for (const t of vieDesSuricates.taps) if (t.p.dot(C.f) > Math.cos(.12)) return { p: t.p, k: 't' }; return null; }
}
const sentinelles = new Sentinelles();
class VieDesSuricates {
  C = null;
  taps = [];
  st = { relief: 0, alarm: 0, guarded: 0, day: 0, up0: 0, up1: 0, dig0: 0, dig1: 0, turns: [] };

  alarme(C, th) { C.al = rnd(7, 11); C.last = th.k; this.st.alarm++; const g = C.guard && C.guard.st === 'guard'; for (const s of C.S) if (s.st !== 'in') { let h = null, bd = -1; for (const o of C.holes) { const d = o.p.dot(s.p); if (d > bd) { bd = d; h = o; } } s.hole = h; s.wait = s === C.guard ? .9 : rnd(0, .25); s.st = 'run'; s.dig = 0; }
  C.guard = null; if (savaneEtLagune.on) savaneEtLagune.alerter(th); Sons.bruit('surialarm', C.p); contemplation.evenement('surialarm', C.p); Carnet.remarquer('surialarm', C.p);
  /* l'alarme profite aux voisins : le lézard ne regarde pas le ciel, il écoute les suricates */
  let n = 0; for (const l of betesDesPays.lizards) if (['bask', 'dart'].includes(l.st) && l.p.dot(C.p) > Math.cos(.3)) { l.st = 'run'; n++; } if (n && g) { contemplation.evenement('surilisten', C.p); Carnet.remarquer('surilisten', C.p); } }
}
var vieDesSuricates = new VieDesSuricates();
const SUA = '#c9a06a', SUB = '#efdcb4', SUD = '#4a3420';
const suHead = (y, z) => [[Forme.sphere(.026, 8, 6), SUA, Forme.placeSimple(0, y, z, 1, .95, 1.1)], [Forme.cone(.014, .034, 6), SUB, Forme.placeSimple(0, y - .006, z + .032, 1, 1, 1, Math.PI / 2)], [Forme.sphere(.0065, 5, 4), '#1a1210', Forme.placeSimple(0, y - .004, z + .05)], [Forme.sphere(.0095, 6, 5), SUD, Forme.placeSimple(.0125, y + .005, z + .017)], [Forme.sphere(.0095, 6, 5), SUD, Forme.placeSimple(-.0125, y + .005, z + .017)], [Forme.sphere(.0045, 5, 4), '#ffffff', Forme.placeSimple(.014, y + .008, z + .025)], [Forme.sphere(.0045, 5, 4), '#ffffff', Forme.placeSimple(-.014, y + .008, z + .025)], [Forme.sphere(.009, 6, 4), SUD, Forme.placeSimple(.023, y + .008, z - .006, .5, 1, 1)], [Forme.sphere(.009, 6, 4), SUD, Forme.placeSimple(-.023, y + .008, z - .006, .5, 1, 1)]];
const zsUpM = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.03, 8, 7), SUA, Forme.placeSimple(0, .07, 0, .92, 2, .9)], [Forme.sphere(.024, 8, 6), SUB, Forme.placeSimple(0, .07, .011, .85, 2, .75)], [Forme.cylindre(.009, .011, .05, 5), SUA, Forme.placeSimple(.013, .022, .004)], [Forme.cylindre(.009, .011, .05, 5), SUA, Forme.placeSimple(-.013, .022, .004)], [Forme.boite(.014, .008, .03), SUD, Forme.placeSimple(.013, .004, .012)], [Forme.boite(.014, .008, .03), SUD, Forme.placeSimple(-.013, .004, .012)], [Forme.cylindre(.0055, .0065, .045, 5), SUB, Forme.placeSimple(.017, .082, .024, 1, 1, 1, .5)], [Forme.cylindre(.0055, .0065, .045, 5), SUB, Forme.placeSimple(-.017, .082, .024, 1, 1, 1, .5)], [Forme.cylindre(.004, .008, .1, 5), SUA, Forme.placeSimple(0, .022, -.045, 1, 1, 1, 1.15)], [Forme.sphere(.007, 5, 4), SUD, Forme.placeSimple(0, .003, -.092)], ...suHead(.145, .006)]), sentinelles.n + sentinelles.petits + 3, .005);
const zsFourM = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.03, 8, 7), SUA, Forme.placeSimple(0, .045, -.012, .92, .9, 1.75)], [Forme.sphere(.024, 7, 5), SUB, Forme.placeSimple(0, .036, -.006, .85, .8, 1.6)], [Forme.boite(.05, .006, .008), '#9a7446', Forme.placeSimple(0, .068, -.03)], [Forme.boite(.048, .006, .008), '#9a7446', Forme.placeSimple(0, .071, -.012)], [Forme.cylindre(.007, .008, .04, 5), SUA, Forme.placeSimple(.016, .02, .02)], [Forme.cylindre(.007, .008, .04, 5), SUA, Forme.placeSimple(-.016, .02, .02)], [Forme.cylindre(.008, .009, .04, 5), SUA, Forme.placeSimple(.016, .02, -.042)], [Forme.cylindre(.008, .009, .04, 5), SUA, Forme.placeSimple(-.016, .02, -.042)], [Forme.cylindre(.004, .008, .1, 5), SUA, Forme.placeSimple(0, .058, -.1, 1, 1, 1, 1.9)], [Forme.sphere(.007, 5, 4), SUD, Forme.placeSimple(0, .074, -.147)], ...suHead(.068, .042)]), sentinelles.n + sentinelles.petits + 3, .005);
const zsHole = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.1, 12, 6), '#d9b06a', Forme.placeSimple(0, 0, 0, 1, .42, 1)], [Forme.sphere(.05, 10, 6), '#c89a55', Forme.placeSimple(.055, .012, -.045, 1, .5, 1)], [Forme.sphere(.036, 10, 6), '#2a1a0e', Forme.placeSimple(0, .017, .072, 1, .72, .55, -.5)]]), 6, .006);
const zsPerch = Forme.enNombreAvecContour(Forme.assembler([[Forme.cylindre(.05, .1, .13, 7), '#b98f58', Forme.placeSimple(0, .06, 0)], [Forme.cylindre(.032, .055, .13, 7), '#a87d49', Forme.placeSimple(.008, .18, .004, 1, 1, 1, .06)], [Forme.cylindre(.03, .034, .03, 7), '#c39a62', Forme.placeSimple(.012, .255, .008)], [Forme.cylindre(.022, .04, .09, 6), '#b08550', Forme.placeSimple(-.06, .05, .03)]]), 1, .007), ZSALT = .268;
const okSu = q => Planete.estDesert(q) && Planete.altitude(q) > NIVEAU_DES_TERRES + .003 && !CACTI.some(c => c.p.dot(q) > Math.cos((c.r || .01) + .008)) && !rochers.some(r => !r.dead && r.p.dot(q) > Math.cos(.022));
function zsStart() { vieDesSuricates.C = null; vieDesSuricates.taps = []; Object.assign(vieDesSuricates.st, { relief: 0, alarm: 0, guarded: 0, day: 0, up0: 0, up1: 0, dig0: 0, dig1: 0, turns: [] }); if (!biomes.des) return;
  let best = null, bs = -1; for (let i = 0; i < 60; i++) { const q = Sphere.chercherLieu(okSu, 40, biomes.des.p, biomes.des.r * .8); if (!q) continue; let n = 0; for (let k = 0; k < 14; k++) if (okSu(Sphere.decaler(q, k < 7 ? .05 : .1, k * TAU / 7, _v5))) n++; if (n > bs) { bs = n; best = q; } if (n === 14) break; } if (!best || bs < 8) return;
  const C = vieDesSuricates.C = { p: best, f: best.clone(), fT: 20, holes: [], S: [], al: 0, calm: 0, guard: null, sun: 0, wt: 3, night: 1, perch: best.clone(), ph: Sphere.capAuHasard(best) };
  for (let i = 0; i < 60 && C.holes.length < 5; i++) { const q = Sphere.autourDe(best, .085, okSu, 6); if (q && q.dot(best) < Math.cos(.034) && !C.holes.some(h => h.p.dot(q) > Math.cos(.042))) C.holes.push({ p: q, h: Sphere.capAuHasard(q) }); } if (C.holes.length < 2) { vieDesSuricates.C = null; return; }
  for (let i = 0; i < sentinelles.n + sentinelles.petits; i++) { const h = C.holes[i % C.holes.length], pup = i >= sentinelles.n; C.S.push(new Suricate({ i, pup, p: h.p.clone(), head: h.h.clone(), hole: h, st: 'in', t: rnd(0, 6), e: rnd(.3, .8), al: 0, sc: pup ? .62 : rnd(.94, 1.08), ph: rnd(0, 9), suri: 1, z: 0 })); vieDesSuricates.st.turns.push(0); } }
const zsOut = s => s.st !== 'in' && s.st !== 'run';
 
 
function zsSim(dt) { for (const t of vieDesSuricates.taps) t.t -= dt; vieDesSuricates.taps = vieDesSuricates.taps.filter(t => t.t > 0); const C = vieDesSuricates.C; if (!C) return; if (C.p.dot(contemplation.vc) < Math.cos(1.25)) return;
  const el = C.p.dot(directionDuSoleil), rest = el < .06 || orages.entrer(C.p, 'sable') || Planete.pleut(C.p), S = C.S, st = vieDesSuricates.st;
  if (rest) { C.night = 1; C.guard = null; for (const s of S) if (s.st !== 'in' && s.st !== 'run') { s.st = 'run'; s.wait = rnd(0, 3); s.slow = 1; } } else if (C.night) { C.night = 0; C.sun = 26; for (const s of S) if (s.st === 'in') s.t = rnd(.5, 7); }
  if (C.sun > 0) C.sun -= dt; if (C.al > 0) C.al -= dt; if (C.calm > 0) C.calm -= dt; const out = S.filter(zsOut);
  const E = betes.eagle; if (E && E.prey && E.prey.suri && E.st === 'dive' && (E.prey.st === 'in' || E.p.dot(E.prey.p) > Math.cos(.013))) { E.st = 'climb'; E.prey = null; contemplation.evenement('surisafe', C.p); }
  if (E && E.st === 'soar' && out.length > 3 && !(C.al > 0) && E.p.dot(C.p) < Math.cos(.16) && E.p.dot(C.p) > Math.cos(.32) && Math.random() < dt * .03) { E.st = 'dive'; E.prey = pick(out); }
  if (!rest && out.length && C.calm <= 0) { const th = sentinelles.menace(C); if (th) { vieDesSuricates.alarme(C, th); C.calm = 24; } }
  if (!rest && (C.fT -= dt) <= 0) { C.fT = rnd(35, 60); C.f = Sphere.autourDe(C.p, .1, okSu, 12) || C.p.clone(); }
  const g = C.guard && ['guard', 'toguard'].includes(C.guard.st) ? C.guard : (C.guard = null), on = g && g.st === 'guard'; if (!rest && !(C.al > 0) && C.sun <= 0) { st.day += dt; if (on) st.guarded += dt; }
  if (on && (C.wt -= dt) <= 0) { C.wt = rnd(5, 9); Sons.bruit('suriwatch', C.p); } const okq = q => Planete.altitude(q) > NIVEAU_DES_TERRES;
  for (const s of S) { s.moving = 0; s.e = clamp(s.e - dt / sentinelles.faim * (s.st === 'guard' ? 1.15 : s.st === 'in' ? .1 : 1), 0, 1); s.t -= dt;
    switch (s.st) {
      case 'run': if ((s.wait -= dt) > 0) { s.moving = 0; break; } if (Animal.marcherVers(s, s.hole.p, s.slow ? .018 : .05, dt, okq) || s.done || s.p.dot(s.hole.p) > Math.cos(.013)) { s.done = false; s.slow = 0; s.st = 'in'; s.t = rnd(1, 7) + (s.pup ? 5 : 0); s.p.copy(s.hole.p); } break;
      case 'in': s.p.copy(s.hole.p); if (rest || C.al > 0 || s.t > 0) break; /* le premier passe la tête ; les autres attendent qu'il soit sorti */ if (!out.length && S.some(o => o !== s && o.st === 'peek')) { s.t = rnd(1, 3); break; } s.st = 'peek'; s.t = rnd(1.5, 3); s.p.copy(s.hole.p).addScaledVector(s.hole.h, .0072).normalize(); s.head.copy(s.hole.h); break;
      case 'peek': if (s.t <= 0) { s.p.copy(s.hole.p).addScaledVector(s.hole.h, .014).normalize(); if (C.sun > 3) { s.st = 'bask'; const q = Sphere.autourDe(s.hole.p, .03, okSu, 8); s.tg = q && q.dot(s.hole.p) < Math.cos(.012) ? q : null; } else { s.st = 'walk'; s.tg = null; } } break;
      case 'bask': if (s.tg) { if (Animal.marcherVers(s, s.tg, .012, dt, okq) || s.done) { s.done = false; s.tg = null; } break; } z2Turn(s, directionDuSoleil, dt * 2); if (C.sun > 5 && C.sun < 18 && S.filter(o => o.st === 'bask' && !o.tg).length >= S.length * .5) { if (!C.bk) { C.bk = 1; contemplation.evenement('suribask', C.p); } Carnet.remarquer('suribask', C.p); } if (C.sun <= 0) { C.bk = 0; s.st = 'walk'; s.tg = null; s.t = rnd(0, 3); } break;
      case 'walk': if (!s.tg) s.tg = s.pup ? zsMentor(s, C) : zsSpot(s, C); if (Animal.marcherVers(s, s.tg, s.pup ? .017 : .013, dt, okq) || s.done) { s.done = false; s.tg = null; s.st = s.pup ? 'beg' : 'dig'; s.t = s.pup ? rnd(2, 5) : rnd(5, 12); } break;
      case 'mob': savaneEtLagune.mobile(s, dt); break;
      case 'beg': if (s.m) z2Turn(s, s.m.p, dt * 4); if (s.t <= 0 || !s.m || !zsOut(s.m)) { s.st = 'walk'; s.tg = null; } break;
      case 'dig': if (on) st.dig1 += dt; else st.dig0 += dt; if (Math.random() < dt * 3 && s.p.dot(contemplation.vc) > Math.cos(.5)) lancerGerbe(0, s.p, ['#e8c98a', '#d9b06a'], 1, .3, .5, .5, .035, 2.4);
        if (Math.random() < dt * sentinelles.trouve) { const b = S.find(o => o.pup && o.st === 'beg' && o.m === s); if (b) { b.e = 1; s.e = Math.min(1, s.e + .1); contemplation.evenement('suripup', s.p); Carnet.remarquer('suripup', s.p); } else if (savaneEtLagune.butin(s)) break; else s.e = Math.min(1, s.e + .34); s.t = Math.min(s.t, 1.5); }
        if (s.t <= 0) { s.st = 'walk'; s.tg = null; } break;
      case 'up': if (on) st.up1 += dt; else st.up0 += dt; if (Math.random() < dt * .8) s.lk = Sphere.capAuHasard(s.p); if (s.lk) z2Turn(s, _v5b.copy(s.p).addScaledVector(s.lk, .1), dt * 5); if (s.t <= 0) { s.st = 'walk'; s.tg = null; } break;
      case 'toguard': if (g !== s) { s.st = 'walk'; s.tg = null; break; } if (Animal.marcherVers(s, C.perch, .02, dt, okq) || s.done || s.p.dot(C.perch) > Math.cos(.0125)) { s.done = false; s.st = 'guard'; s.p.copy(C.perch); s.t = sentinelles.tour * rnd(.8, 1.3); s.g0 = 0; st.turns[s.i]++; if (C.lastG && C.lastG !== s) { st.relief++; if (st.relief % 3 === 0) contemplation.evenement('guard', C.p); Carnet.remarquer('guard', C.p); } C.lastG = s; } break;
      case 'guard': s.g0 += dt; if (Math.random() < dt * .5) s.lk = Sphere.capAuHasard(s.p); if (s.lk) z2Turn(s, _v5b.copy(s.p).addScaledVector(s.lk, .1), dt * 2.5); if (s.e < .2 || (s.t <= 0 && s.e < .45)) { C.guard = null; s.st = 'walk'; s.tg = null; s.p.copy(C.perch).addScaledVector(s.head, .012).normalize(); } break; }
    /* les deux règles : le ventre plein, je veille ; et sans veilleur, je lève la tête bien plus souvent */
    if (!s.pup && (s.st === 'dig' || s.st === 'walk') && C.sun <= 0 && !(C.al > 0)) { if (on && s.e > .68 && g === C.guard && g.g0 > sentinelles.tour * .5 && Math.random() < dt * .05) { /* « à moi » */ g.st = 'walk'; g.tg = null; g.p.copy(C.perch).addScaledVector(g.head, .0126).normalize(); C.guard = s; s.st = 'toguard'; } else if (!C.guard && s.e > sentinelles.assez && (s !== C.lastG || s.e > .75) && Math.random() < dt * sentinelles.garde * (s.e - sentinelles.assez + .05)) { C.guard = s; s.st = 'toguard'; } else if (Math.random() < dt * (on ? .02 : .13)) { s.st = 'up'; s.t = rnd(2, 4.5); s.lk = null; } } }
  /* chacun sa place */
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const a = S[i], b = S[j]; if (!zsOut(a) || !zsOut(b) || a.st === 'guard' || b.st === 'guard' || a.st === 'peek' || b.st === 'peek') continue; const d = Sphere.distance(a.p, b.p), m = .0095; if (d > m) continue; _zt.copy(a.p).sub(b.p); if (_zt.lengthSq() < 1e-12) _zt.copy(Sphere.capAuHasard(a.p)); _zt.normalize().multiplyScalar((m - d) * Math.min(1, dt * 4) * .5); a.p.add(_zt).normalize(); b.p.sub(_zt).normalize(); }
  for (const s of S) if (zsOut(s) && s.st !== 'guard' && s.st !== 'peek') for (const [q, r] of [[C.perch, .0125], ...C.holes.map(h => [h.p, .0105])]) { if (s.st === 'toguard' && q === C.perch) continue; const d = Sphere.distance(s.p, q); if (d < r) { _zt.copy(s.p).sub(q); if (_zt.lengthSq() < 1e-12) _zt.copy(Sphere.capAuHasard(q)); s.p.copy(q).addScaledVector(_zt.normalize(), r).normalize(); } } }
function z2Turn(s, to, k) { _v5.copy(to).addScaledVector(s.p, -s.p.dot(to)); if (_v5.lengthSq() < 1e-9) return; s.head.lerp(_v5.normalize(), Math.min(1, k)).addScaledVector(s.p, -s.p.dot(s.head)); if (s.head.lengthSq() < 1e-6) s.head.copy(Sphere.capAuHasard(s.p)); s.head.normalize(); }
function zsSpot(s, C) { for (let i = 0; i < 8; i++) { const q = Sphere.autourDe(C.f, .06, okSu, 4); if (q && !C.S.some(o => o !== s && (o.tg || o.p).dot(q) > Math.cos(.014)) && q.dot(C.perch) < Math.cos(.016)) return q; } return Sphere.autourDe(C.p, .07, okSu, 10) || C.p.clone(); }
function zsMentor(s, C) { const L = C.S.filter(o => !o.pup && ['dig', 'walk'].includes(o.st)); s.m = L.length ? pick(L) : null; return s.m ? Sphere.decaler(s.m.p, .011, rnd(0, TAU), new V3()) : zsSpot(s, C); }
function zsFrame(rdt, now) { let u = 0, f = 0, h = 0, p = 0; const C = vieDesSuricates.C; if (C && C.p.dot(contemplation.vc) > Math.cos(.75)) { for (const o of C.holes) { Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), Planete.rayonDuSol(o.p) - .004, 1.35); zsHole.setMatrixAt(h++, _zM); } Dessin.repereEn(C.perch, C.ph, Planete.rayonDuSol(C.perch) - .006, 1.35); zsPerch.setMatrixAt(p++, _zM);
    for (const s of C.S) { if (s.st === 'in') { s.vp = null; continue; } if (!s.vp) { s.vp = s.p.clone(); s.z = s.st === 'peek' ? -.16 : 0; } else Dessin.suivreLeSol(s.vp, s.p, Math.min(1, rdt * 9));
      const up = ['peek', 'up', 'guard', 'beg'].includes(s.st) || (s.st === 'mob' && !s.moving) || (s.st === 'bask' && !s.tg), tz = s.st === 'guard' ? ZSALT * 1.35 - .006 : s.st === 'peek' ? -.085 : 0; s.z += (tz - s.z) * Math.min(1, rdt * (s.st === 'guard' ? 5 : 4)); const near = s.st === 'toguard' ? clamp(1 - (Sphere.distance(s.p, C.perch) - .0125) / .008, 0, 1) * ZSALT * .7 : 0; s.k = (s.k ?? 0) + ((up ? 1 : 0) - (s.k ?? 0)) * Math.min(1, rdt * 7);
      const ph = now * 3.4 + s.ph, run = s.moving ? Math.abs(Math.sin(ph * 4)) * (s.st === 'run' ? .03 : .012) : 0;
      if (s.k > .5) { const br = 1 + .02 * Math.sin(now * 2.2 + s.ph), yaw = s.st === 'bask' ? .12 * Math.sin(now * .5 + s.ph) : .55 * Math.sin(now * .8 + s.ph) * (Math.sin(now * .33 + s.ph) > 0 ? 1 : .2); Dessin.repereEn(s.vp, Dessin.tourDeFace(s.vp, s.head), Planete.rayonDuSol(s.vp) + s.z + near, 1.75 * s.sc, s.st === 'bask' ? -.13 : s.st === 'beg' ? .08 * Math.sin(now * 9 + s.ph) : 0, 0, yaw, (.62 + .38 * (s.k - .5) * 2) * br); zsUpM.setMatrixAt(u++, _zM); }
      else { Dessin.repereEn(s.vp, Dessin.tourDeFace(s.vp, s.head), Planete.rayonDuSol(s.vp) + s.z + near + run, 1.75 * s.sc, s.st === 'dig' ? .42 + .14 * Math.sin(now * 17 + s.ph) : -.8 * s.k + (s.moving ? .07 * Math.sin(ph * 4) : 0), s.st === 'dig' ? .07 * Math.sin(now * 8.5 + s.ph) : 0, 0); { const r = gestes.etape(s, rdt, .07 * s.sc, { g: s.st === 'run' ? 1 : 0, h: s.st === 'dig' ? .35 : 0, tp: s.st === 'run' ? 1.1 : 0 }); if (s.st === 'dig') { r.ph += rdt * 26; r.a = .7; } gestesJustes.poserEn(zsFourM, f, r, .2 * Math.sin(now * 3 + s.ph)); } zsFourM.setMatrixAt(f++, _zM); } } }
  zsUpM.count = u; zsFourM.count = f; zsHole.count = h; zsPerch.count = p; for (const x of [zsUpM, zsFourM, zsHole, zsPerch]) x.instanceMatrix.needsUpdate = true; }

rigUp(z2Sheep, 'BBBBBBHPPHHHHHLLLL', { lv: 1, cou: [.075, .055], n: [.3, .15], h: [.31, .2], hip: .17, k: .25, l: .13 });
rigUp(z2Wolf, 'BBHHHOOHHHHHTLLLL', { lv: -1, cou: [.082, .06], n: [.36, .15], h: [.43, .25], hip: .2, t: [.36, -.22], tl: .2, k: .4, l: .1 });
rigUp(czDeerM, 'BBNHHOOHHTLLLL', { lv: 1, n: [.41, .13], h: [.58, .21], hip: .3, t: [.42, -.2], tl: .04, k: .42, l: .115 });
rigUp(czAntM, 'H', { n: [.41, .13], h: [.58, .21], hip: .3, k: .42, l: .115 });
rigUp(z2Fox, 'BBHHHOOHHLLLLTT', { lv: -1, cou: [.054, .042], n: [.22, .11], h: [.27, .16], hip: .16, t: [.22, -.11], tl: .16, k: .4, l: .07 });
rigUp(z2Bear, 'BHHHOOHHLLLL', { lv: -1, cou: [.11, .085], n: [.33, .12], h: [.37, .18], hip: .21, k: .4, l: .1 });
rigUp(z3Sow, 'BBBHHHHOOHHLLLLT', { cou: [.085, .075, .02], n: [.22, .12], h: [.2, .19], hip: .12, t: [.27, -.17], tl: .08, k: .3, l: .05 });
rigUp(z3Piglet, 'BBBHHHHOOBBBBLLLLT', { cou: [.085, .075, .02], n: [.22, .12], h: [.2, .19], hip: .12, t: [.27, -.17], tl: .08, k: .3, l: .05 });
rigUp(czCamelM, 'BBBBBNHNHHHHHHHHHHHOOHTT', { lv: 1, n: [.5, .2], h: [.55, .405], hip: .42, t: [.53, -.23], tl: .12, k: -.72, l: 0 });
rigUp(z2Heron, 'BBT' + 'BBB'.repeat(2) + 'BBB' + 'NNNNN' + 'HHHHHH' + 'HHHHHH' + 'LLLLLL'.repeat(2), { n: [.35, .07], h: [.512, .108], hip: .28, t: [.32, -.08], tl: .1, k: .55, l: .06 });
rigUp(z2Hog, 'B'.repeat(z2Hog.geometry.userData.n.length - 15) + 'HHHOO' + 'HHHHHH' + 'LLLL', { n: [.03, .045], h: [.03, .06], hip: .027, k: .3 }); rigUp(z2Frog, 'BBBBB' + 'BBB' + 'BBBBBB' + 'LLLLLLLLLL', { n: [.03, .01], h: [.04, .02], hip: .034, k: .2 });
rigUp(z2Swan, 'BBT' + 'BBB'.repeat(2) + 'NNNNN' + 'HHHH' + 'HHHHHH', { n: [.07, .085], h: [.236, .09], hip: .05, t: [.07, -.08], tl: .04, k: .55, l: .02 });
rigUp(z2Duck, 'BBTT' + 'BBB'.repeat(2) + 'T' + 'NN' + 'HHH' + 'HHHHHH', { n: [.05, .048], h: [.08, .055], hip: .05, t: [.05, -.06], tl: .03, k: .3, l: .02 });
rigUp(z2Squir, 'BBHOOHHT', { n: [.07, .02], h: [.09, .03], hip: .05, t: [.05, -.04], tl: .06, k: .5 });
rigUp(z3Otter, 'Q', { hip: .2 }); rigUp(z3Liz, 'Q', { hip: .1 });
rigUp(z2Dolph, 'S', { hip: .3 }); rigUp(czWhaleM, 'S', { hip: 1 });
rigUp(zsFourM, 'BBBBLLLLTTHHHHHHHHH', { n: [.055, .02], h: [.066, .036], hip: .04, t: [.055, -.055], tl: .06, k: .3 });

