/* ================= v114 : le regard =================
   En balade, la caméra sait ce qui se passe. Chaque scène s'annonce ; elle garde la plus rare, la plus proche, la mieux éclairée, cherche un angle dégagé, s'approche en douceur, reste, puis recule. */
const RGD = { on: 0, S: [], n: {}, vu: {}, t: 0, pause: 14, v: 0, o: null, hist: [], to: null };
const RGG = ['eleph', 'whale', 'orque', 'manta', 'girafe', 'camel', 'calmar', 'boeufmusque', 'gnou', 'hippo'], RGNUIT = /lun|luciol|ff|nuit|hibou|chouette|bio|aurore|verluisant|belledenuit|sphinx|paon|roussette|chauve|calmar|ponte|corail/i;
function rgdNote(k, p) { if (!p || !p.isVector3 || !isCozy() || MT.play || !(p.lengthSq() > .5)) return; RGD.n[k] = (RGD.n[k] || 0) + 1; const S = RGD.S, o = S.find(o => o.k === k && o.p.dot(p) > .995); if (o) { o.t = 0; o.c++; return; } { const q = p.clone().normalize(); S.push({ k, p: q, q, t: 0, c: 1 }); }; if (S.length > 40) S.shift(); if (RGD.o && RGD.o.q.dot(p) > .996) { RGD.o.t0 = clamp(RGD.o.tenu + 8, RGD.o.t0, 34); } }
function rgdNote_(o) { /* ce que vaut une scène, à cet instant */
  const a = Math.acos(clamp(CF.dot(o.q), -1, 1)); if (a > 1.1 || o.t > 8 - a * 3) return 0; const nu = nightK(o.q), vu = RGD.vu[o.k]; if (vu && RGD.t - vu < 260) return 0;
  return (1 + 2.6 / (1 + Math.log(1 + RGD.n[o.k]))) * (BOOKK['s_' + o.k] && !CZ.book['s_' + o.k] ? 1.5 : 1) * (1 - a * .45) * (nu > .5 && !RGNUIT.test(o.k) ? .4 : 1) * (1 + Math.min(3, o.c - 1) * .1); }
function rgdSujet(o) { /* qui joue la scène : la bête la plus proche, qu'on ne quittera plus */
  let b = null, d = .035; for (const l of czLookAll()) { const a = angB(l.p, o.q); if (a < d) { d = a; b = l; } } return b; }
function rgdAngle(q, vis) { /* d'où regarder : pas d'arbre devant, le soleil de côté, et tourner le moins possible */
  const A = new V3(), B = new V3(), T = trees.filter(t => !t.dead && t.p.dot(q) > .93); let best = 0, bs = 1e9; for (let i = 0; i < 16; i++) { const g = (i - 8) * TAU / 16; A.copy(CN).addScaledVector(q, -CN.dot(q)).normalize().applyAxisAngle(q, g); B.crossVectors(q, A); let c = Math.abs(g) * .55; for (const t of T) { const x = t.p.dot(B), y = -t.p.dot(A); if (y > .01 && y < .36 && Math.abs(x) < .05 + .03 * y) c += y < .16 ? 1.6 : .9 * (1 - (y - .16) * 3); }
    const s = sunDir.dot(A); c += s > .35 ? (s - .35) * 1.2 : 0; if (vis) c += Math.abs(vis.dot(A)) * .35; if (c < bs) { bs = c; best = g; } } return A.copy(CN).addScaledVector(q, -CN.dot(q)).normalize().applyAxisAngle(q, best).clone(); }
function rgdPrend(o) { const s = rgdSujet(o), k = s ? s.k : '', q = s ? s.p : o.p, e = s && s.o || {}, h = H(o.q), gr = RGG.includes(k); RGD.o = { k: o.k, s, p: q, q: o.q.clone(), t0: rnd(15, 22), tenu: 0, tot: 0, arr: 0, d: gr ? 14.4 : h < -.02 ? 13 : rnd(12, 12.9), N: rgdAngle(o.q, e.h || e.head || e.vh), nu: isNight(o.q) }; RGD.vu[o.k] = RGD.t; RGD.v *= .3; RGD.dv = PMD.on ? PMD.vd || 0 : 0; PMD.nf = 0; PMD.pl = null; CZ.camTg = { k: 'scene', p: RGD.o.q, d: RGD.o.d, w: 1 }; }
function rgdLache() { RGD.hist.push(RGD.o.k); if (RGD.hist.length > 30) RGD.hist.shift(); RGD.o = null; RGD.pause = rnd(9, 18); CZ.camTg = null; CZ.camT = rnd(5, 9); CZ.camD = rnd(16.5, 19); }
function rgdCam(rdt) { let o = RGD.o; const pris = CZ.camTg && CZ.camTg.k === 'scene'; if (o && !pris) { RGD.o = o = null; RGD.pause = 10; }
  if (!o) { if ((RGD.pause -= rdt) > 0 || pmGarde()) return false; let b = null, m = 1.35; for (const x of RGD.S) { const n = rgdNote_(x); if (n > m) { m = n; b = x; } } if (!b) { RGD.pause = .5; return false; } rgdPrend(b); o = RGD.o; }
  if (camS._th !== camS.th || camS._ph !== camS.ph) camFromAngles(); camS.tth = null; follow = false; o.tot += rdt;
  /* on suit la bête, un peu devant elle */
  if (o.s && o.p.isVector3) { if (o.p.dot(o.q) < .97) o.fin = 1; else o.q.lerp(o.p, Math.min(1, rdt * 1.6)).normalize(); }
  const a = Math.acos(clamp(CF.dot(o.q), -1, 1)), vm = Math.min(.3, a * .7 + .004); RGD.v += clamp(vm - RGD.v, -rdt * .5, rdt * .11); if (a > 1e-4) { _ca.crossVectors(CF, o.q); if (_ca.lengthSq() > 1e-10) { _cqq.setFromAxisAngle(_ca.normalize(), Math.min(a, rdt * RGD.v)); CF.applyQuaternion(_cqq).normalize(); CN.applyQuaternion(_cqq); } }
  CN.addScaledVector(CF, -CF.dot(CN)).normalize(); { const N = o.N; N.addScaledVector(CF, -CF.dot(N)); if (N.lengthSq() > .01) { N.normalize(); if (o.arr) N.applyAxisAngle(CF, rdt * .011); _ca.crossVectors(CN, N); const g = Math.atan2(_ca.dot(CF), CN.dot(N)); RGD.r = (RGD.r || 0) + clamp(clamp(g * .5, -.3, .3) - (RGD.r || 0), -rdt * .16, rdt * .16); CN.applyAxisAngle(CF, RGD.r * rdt); } }
  CN.addScaledVector(CF, -CF.dot(CN)).normalize(); camToAngles();
  /* on prend un peu de hauteur en chemin, on descend en arrivant */
  const dv = clamp((o.d + Math.min(3.2, a * 5.5) - camS.d) * .55, -1.5, 1.2); RGD.dv += clamp(dv - RGD.dv, -rdt * .9, rdt * .9); camS.d = Math.max(zMin(), camS.d + RGD.dv * rdt);
  if (!o.arr && a < .035 && Math.abs(camS.d - o.d) < .9) { o.arr = 1; if (BOOKK['s_' + o.k]) czSee('s_' + o.k); if (!CZ.evQ.includes(o.k)) CZ.evQ.unshift(o.k); }
  if (o.arr) o.tenu += rdt; if (o.fin || o.tenu > o.t0 || o.tot > 48) rgdLache(); return true; }
function rgdPas(rdt) { RGD.t += rdt; for (const o of RGD.S) o.t += rdt; if (RGD.S.length && RGD.S[0].t > 14) RGD.S.shift(); }
