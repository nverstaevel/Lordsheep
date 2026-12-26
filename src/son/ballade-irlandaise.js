/* ================= v135 : la ballade irlandaise =================
   Un air de voyage à trois temps, sur cinq notes, en A A B A : le couplet part du sol grave, monte jusqu'au sol, redescend chez lui ; le pont s'envole ; le couplet revient.
   La flûte irlandaise et le violon chantent, la harpe balance, le bodhrán marche tout bas. Le lieu change l'accompagnement et l'instrument de la reprise, les événements citent l'air. */
Object.assign(MUI, { whistle: { d: 3.2, s: [1, .16, .07, .02], br: .045, a: .035, vib: 5.2, vd: .0045 }, violon: { d: 3.6, s: [1, .72, .5, .44, .26, .2, .15, .1, .07, .04], br: .015, a: .085, vib: 5.7, vd: .0055 } });
Object.assign(MUI.piano, { d: 4.4, a: .005, c: .012, f(P, f) { const g = Math.pow(220 / f, .3); for (let n = 1; n < 9; n++) { const F = f * n * Math.sqrt(1 + .0003 * n * n), v = .8 / Math.pow(n, 1.75); P(F * .9995, v * .62, g * .75 / (.55 + .45 * n)); P(F * 1.0006, v * .38, g * 2.6 / (.7 + .3 * n)); } } });
const THK = { M: [0, 4, 7], m: [0, 3, 7], d: [0, 4, 7, 10], n: [0, 3, 7, 10], s: [0, 3, 7, 9] };
/* l'harmonie, deux mesures à trois temps par ligne : [fondamentale, couleur] */
const THC = (() => { const X = (...L) => L.map(x => x.split(' ').flatMap(y => { const m = y.match(/^(\d+)(\w)$/); return [+m[1], m[2]]; })), a = ['0M 0M', '9m 5M'], f = ['0M 5M', '0M 0M'], b = ['0m 0m', '5m 10M'], g = ['0m 10M', '0m 0m'];
  return { maj: X(...a, '0M 9m', '7M 7M', ...a, ...f, '9m 5M', '0M 0M', '9m 5M', '7M 7M', ...a, ...f), min: X(...b, '0m 5M', '3M 10M', ...b, ...g, '0m 3M', '3M 10M', '8M 8M', '7m 10M', ...b, ...g) }; })();
const THB = (() => { const a = [[0, -8], [-3, -7]], f = [[0, -7], [0, 0]], b = [[0, 0], [-7, -2]], g = [[0, -2], [0, 0]]; return { maj: [...a, [0, -3], [-5, -5], ...a, ...f, [-3, -7], [0, -8], [-3, -7], [-5, -5], ...a, ...f], min: [...b, [0, -7], [3, -2], ...b, ...g, [0, 3], [-5, -2], [-4, -4], [-5, -2], ...b, ...g] }; })();
/* le chant : [place sur 12, demi-tons au-dessus de la tonique, durée]. Le mineur est le même air sur l'autre gamme de cinq notes */
const thT = (a, b, c, d, e, f) => [[0, a, 3], [3, b, 1], [4, c, 2], [6, d, 3], [9, e, 1], [10, f, 2]], THP = { '-5': -5, '-3': -2, 0: 0, 2: 3, 4: 5, 7: 7, 9: 10, 12: 12, 14: 15, 16: 17 };
const THM = (() => { const lev = [[10, -5, 1], [11, -3, 1]], a = [thT(0, 2, 4, 7, 9, 7), [[0, 4, 3], [3, 2, 1], [4, 0, 2], [6, -3, 4], ...lev]], fin = [[[0, 0, 3], [3, 2, 1], [4, 4, 2], [6, 4, 2], [8, 2, 2], [10, -3, 2]]];
  const maj = [...a, thT(0, 2, 4, 4, 7, 4), [[0, 2, 9], ...lev], ...a, ...fin, [[0, 0, 8], [10, 7, 2]], [[0, 12, 3], [3, 14, 1], [4, 12, 2], [6, 9, 4], [10, 7, 2]], [[0, 7, 3], [3, 9, 1], [4, 7, 2], [6, 4, 4], [10, 7, 2]], [[0, 12, 3], [3, 14, 1], [4, 16, 2], [6, 14, 2], [8, 12, 2], [10, 9, 2]], [[0, 7, 3], [3, 9, 1], [4, 7, 2], [6, 2, 3], ...lev], ...a, ...fin, [[0, 0, 9], ...lev]];
  return { maj, min: maj.map(X => X.map(([p, x, l]) => [p, THP[x], l])) }; })();
/* le second air, celui du large : mêmes cinq notes, même pas, mais il regarde loin. Il part du sol, tient le do d'en haut, et rentre par la même porte */
const THM2 = (() => { const a = [[[0, 7, 4], [4, 9, 2], [6, 12, 6]], [[0, 9, 3], [3, 7, 1], [4, 4, 2], [6, 7, 6]]], maj = [...a, thT(4, 2, 0, 2, 4, 7), [[0, 2, 9], [10, 4, 2]], ...a, [[0, 4, 3], [3, 2, 1], [4, 0, 2], [6, 2, 4], [10, -3, 2]], [[0, 0, 9], [10, 7, 2]], [[0, 14, 4], [4, 12, 2], [6, 9, 6]], [[0, 12, 4], [4, 9, 2], [6, 7, 6]], thT(9, 12, 9, 7, 4, 2), [[0, 7, 9], [10, 4, 2]], ...a, [[0, 4, 3], [3, 2, 1], [4, 0, 2], [6, 2, 4], [10, -3, 2]], [[0, 0, 9], [10, -5, 1], [11, -3, 1]]]; return { maj, min: maj.map(X => X.map(([p, x, l]) => [p, THP[x], l])) }; })();
const THC2 = (() => { const X = (...L) => L.map(x => x.split(' ').flatMap(y => { const m = y.match(/^(\d+)(\w)$/); return [+m[1], m[2]]; })), a = ['0M 5M', '9m 0M'], f = ['0M 5M', '0M 0M'], b = ['0m 8M', '10M 3M'], g = ['5m 3M', '0m 0m']; return { maj: X(...a, '0M 7M', '7M 7M', ...a, ...f, '10M 5M', '5M 0M', '5M 0M', '7M 7M', ...a, ...f), min: X(...b, '5m 3M', '3M 3M', ...b, ...g, '8M 10M', '0m 3M', '10M 3M', '7m 7m', ...b, ...g) }; })();
for (const k of ['mer', 'route', 'fond', 'abysses', 'toundra', 'mont']) MA[k].air = 2;
const THD = [.88, .84, .9, .84, .92, .88, .92, .84, 1.08, 1, 1.16, 1.02, .96, .9, .9, .78], THR = [1, 1, 1, 1.03, 1, 1, 1.01, 1.03, .99, .99, .99, 1.05, 1, 1, 1.05, 1.08];
/* la main gauche : v valse, b berceuse, c choral, o orage, sinon nocturne */
const THS = { savane: 'v', bush: 'v', mer: 'b', mangrove: 'b', pluie: 'b', nuitete: 'b', desert: 'b', foret: 'b', billabong: 'b', jungle: 'b', mont: 'c', glace: 'c', toundra: 'c', fond: 'c', abysses: 'c', aurore: 'c', nuithiv: 'c', orage: 'o' };
for (const k of Object.keys(MA)) { const A = MA[k]; A.s = k === 'orage' ? .24 : clamp(A.s * A.b / 12, .262, .305); A.b = 12; A.hi = A.m === 'hij'; A.m = ['min', 'hij'].includes(A.m) ? 'min' : 'maj'; A.gb = A.ba; delete A.pe; A.bo = 0; A.st = THS[k] || 'n'; A.mg = ['guitare', 'oud', 'kalimba', 'marimba'].includes(A.ac[0]) ? A.ac[0] : 'harpe'; }
/* l'automne, la reprise passe en mineur */
const thModeN = (A, bar = Math.floor(musique.st / 12)) => A.m === 'min' || ecosysteme.si === 2 && bar % 48 > 15 ? 'min' : 'maj', thA = () => Object.assign(Object.create(MA[musique.cur]), { m: thModeN(MA[musique.cur]) });
/* le désert baisse une note, et tout l'air change de pays */
const thMes = (A, bar) => { const X = (A.air ? THM2 : THM)[A.m][bar % 16]; return A.hi ? X.map(([p, x, l]) => [p, x === 3 ? 1 : x === 15 ? 13 : x, l]) : X; }, thBase = A => 60 + (((A.r - 60) % 12) + 12) % 12;
/* l'habit d'une mesure : l'accord, la couleur, le pas */
function thHabit(A, bar, s) { const H0 = Object.create(A); H0.m = thModeN(A, bar); let X = (A.air ? THC2 : THC)[H0.m][bar % 16]; if (A.hi && bar % 16 === 3) X = [1, 'M', 10, 'm']; const j = s >= 6 && X.length > 2 ? 2 : 0, r = X[j] > 6 ? X[j] - 12 : X[j]; H0.K = THK[X[j + 1]].map(x => x + r); H0.dm = X.length > 2; { const y = THB[H0.m][bar % 16]; H0.ba = A.air ? r : y[j ? 1 : 0] ?? y[0]; } H0.c = 0; H0.s = A.s * thPas() * THR[bar % 16]; return H0; }
const thPas = () => [.97, 1, 1.05, 1.1][ecosysteme.si] || 1, thSouffle = (A, st) => thPas() * THR[Math.floor(st / 12) % 16];
/* la forme : l'air ; l'air repris et orné ; puis la main gauche seule ; puis le silence */
function thForme(bar) { const k = bar % 48; return k < 32 ? [1, 1, 1] : k < 40 ? [.9, .8, 0] : [.7, .6, 0]; }
/* accompagnement et nappe */
function thMain(A, t, s, bar, F, b) { const K = A.K, L = A.dm ? 6 : 12, q = s % L, M = musique.bus, si = ecosysteme.si, reste = (L - q) * A.s; let ba = A.r + (A.hi && bar % 16 === 3 && s < 6 ? 1 : A.ba); while (ba > 47) ba -= 12; while (ba < 34) ba += 12; const U = [ba]; for (let m = ba + 7; U.length < 9; m++) if (K.some(x => (((m - A.r - x) % 12) + 12) % 12 === 0)) U.push(m); const N = i => U[i], ref = (bar % 16 >> 2) === 2 ? 1.12 : bar % 48 < 4 ? .85 : 1;
  if (q === 0) { const D = L * A.s, v = A.pad[0] * .62 * F[0]; for (const i of [2, 3, 4]) { const f = mtof(N(i)); tone('triangle', f * .9985, 0, t, D * 1.08, v, M, { a: D * .3, lp: Math.min(1000, A.pad[1]) }); tone('sine', f * 1.002, 0, t, D * 1.05, v * .7, M, { a: D * .35 }); } if (A.houle) hiss(t, D, .012, 'lowpass', 300, M, { a: D * .5, f1: 900 }); }
  const g = F[1] * ref; if (!g) return; const p = (i, v, x = 0) => musique.nombre(A.mg, N(i), t + x + rnd(0, .012), .115 * v * g, Math.min(3.2, reste * 1.02), -.28 + .05 * (i % 6)), basse = v => { musique.nombre(A.mg === 'kalimba' || A.mg === 'marimba' ? 'harpe' : A.mg, ba, t, .16 * v * g, Math.min(3.4, reste * 1.05), -.1); tone('sine', mtof(ba), 0, t, Math.min(3, reste), A.gb * .5 * g, M, { a: .05 }); };
  /* accords ouverts : la basse, la quinte, puis l'accord qui monte et redescend, toujours du même pas */
  const st = A.st, w = L === 6 ? [0, 1, 2, 3, 4, 3] : [0, 1, 2, 3, 4, 3, 2, 3, 4, 3, 2, 1];
  if (st === 'v') { if (q === 0) basse(1); else if (s === 6) p(1, .9); else if (s % 6 === 2 || s % 6 === 4) for (const i of [2, 3, 4]) p(i, .48); }
  else if (st === 'c') { if (q === 0) { basse(.95); [1, 2, 3, 4].forEach((i, j) => p(i, .6, .07 + j * .075)); } else if (s === 6) [2, 3, 4].forEach((i, j) => p(i, .45, j * .06)); else if (s === 9) p(3, .4); }
  else if (st === 'o') { const z = [1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2]; if (q === 0) basse(1.25); p(z[(s * 2) % 12], .6); p(z[(s * 2 + 1) % 12], .5, A.s / 2); }
  else if (st === 'b') { const z = [0, 0, 2, 3, 0, 2, 1, 0, 3, 4, 0, 2]; if (q === 0) basse(1); else if (z[s]) p(z[s], s === 6 ? .75 : .55); }
  else if (q === 0) basse(1); else p(w[q], [.8, .56, .6, .6, .68, .52][q % 6]); }
/* le chant. Premier tour : la flûte seule, puis le violon la rejoint, le pont à deux, le couplet ensemble. Second tour : l'instrument du lieu mène */
function thChante(A, t, s, bar, F, T) { const k = bar % 16, cy = Math.floor(bar / 16) % 3, si = ecosysteme.si, B = thBase(A), X = balladeDuMonde.air(thMes(A, bar), A, bar, si), par = k >> 2, loc = A.me[0], ls = !!MUI[loc].s;
  if (!F[2]) { const z = bar % 48; if (z === 47 && s > 9 && F[0]) musique.nombre('harpe', B + (s === 10 ? -5 : A.m === 'min' ? -2 : -3), t, .13, 0, 0); else if (z > 35 && z < 40) for (const [p, x] of thMes(A, z - 36)) if (p === s) musique.nombre('boite', B + 12 + x, t, .05 * F[0], 0, .3); return; }
  const oc = B < 67 ? 12 : 0, g = 1.18 * F[2] * THD[k], duo = mlDuo[musique.cur], n1 = duo ? duo[0] : A.m === 'min' ? 'violon' : 'whistle', n2 = duo ? duo[1] : n1 === 'violon' ? 'whistle' : 'violon', L = cy === 1 ? [[loc, 1.05, 0, .1], par ? [par === 2 ? 'whistle' : 'violon', .62, par === 1 && !oc ? -12 : 0, -.2] : 0, par > 1 ? ['harpe', .5, 0, .3] : 0] : [[n1, 1, 0, .05], par ? [n2, par === 2 ? .75 : .55, par === 1 && !oc && n2 === 'violon' ? -12 : 0, -.25] : 0, ['harpe', .42, 0, .3]];
  const L2 = musiqueDuRegard.voix(L, cy); for (const [p, x, l] of X) { if (p !== s) continue; const du = l * A.s / musiqueDuRegard.t, v = g * (p % 6 === 0 ? 1.06 : l === 1 ? .8 : .94) * rnd(.97, 1.03);
    for (const V of L2) { if (!V) continue; const [, w, o, pan] = V, i = oreilleDuPromeneur.convient(V[0]), su = !!MUI[i].s, bas = i === 'cello' || i === 'cor' ? -12 : i === 'whistle' ? oc : 0; let dt = V === L2[0] ? 0 : .012;
      /* la coupe : une petite note à peine touchée, comme les doigts d'un flûtiste */
      if (V === L2[0] && su && l > 2 && p % 6 === 0 && Math.random() < (si === 0 ? .55 : .3)) { musique.nombre(i, B + x + bas + (A.m === 'min' ? 3 : 2), t, (MUV[i] || .1) * v * .5, .035, pan); dt = .055; }
      musique.nombre(i, B + x + o + bas, t + dt, (MUV[i] || .1) * w * v, su ? Math.min(2.9, du * (l > 2 ? .98 : .94)) : 0, pan); }
    /* l'été, une seconde voix, une marche plus bas dans l'accord */
    if (si === 1 && par === 3 && l > 1) { let y = x - 3; while (!A.K.some(z => (((y - z) % 12) + 12) % 12 === 0)) y--; musique.nombre('violon', B + y, t + .01, .045 * v, du, -.35); }
    if (si === 3) musique.nombre('celesta', B + x + 12, t + .03, .035 * g, 0, .35); else balladeDesSaisons.voix(A, x, l, B, t, s, par, si, v, du); }
  balladeDuMonde.repondre(A, X, s, bar, t, B, F);
  /* quand le chant tient sa note, la harpe répond */
  if ((k === 3 || k === 7 || k === 15) && s > 2 && s < 9) { const i = s - 2, n = A.K.length; musique.nombre(si === 3 ? 'celesta' : 'harpe', B + A.K[i % n] + 12 * Math.floor(i / n), t, .06 * F[2], 0, .35); }
  /* le bourdon des cornemuses et le bodhrán, de loin */
  if (s === 0 && k % 2 === 0 && (par === 3 || A.m === 'min')) { let m = A.r; while (m > 50) m -= 12; musique.nombre('bourdon', m, t, .026, Math.min(3.3, 11.5 * A.s), 0); }
  if (A.st !== 'c' && (cy === 1 || par === 2) && musiqueDuRegard.percussion()) { const q = s % 6, w = { 0: 1, 3: .3, 4: .5, 5: .28 }[q]; if (w) { tone('sine', q ? 118 : 88, q ? 92 : 62, t, q ? .1 : .2, .05 * w, musique.bus, { a: .004, glide: .06 }); hiss(t, .03, .006 * w, 'bandpass', 900, musique.bus, { a: .002 }); } } }
const MUV = { whistle: .1, violon: .085, corde: .095, flute: .095, ocarina: .1, bois: .1, ney: .105, cor: .1, cello: .11, choeur: .085, vibra: .16, kalimba: .19, celesta: .14, harpe: .19, guitare: .18, oud: .18, verre: .1, boite: .1, marimba: .17, piano: .24 };
/* --- les événements citent l'air --- */
const thR = u => [[0, 3], [1, 1], [2, 2], [4, 3], [5, 1], [4, 2], [2, 3], [1, 1], [0, 4]].map(([d, w]) => [d, w * u]), thG = u => [[4, 2], [7, 3], [8, 1], [9, 2], [8, 2], [7, 2], [5, 2], [4, 5]].map(([d, w]) => [d, w * u]);
const THE = [
  ['naissance', /^(lamb|kit|alevin|arbrene|sprout|joint|mere|ponte|recifponte|refleurit|grandprintemps)$/, ['boite', thR(.24), .1, 12], 'cello'],
  ['adieu', /^(adieu|necro|treefall|scav|rupture)$/, ['cello', thR(.36), .11, 0], 'choeur', 1],
  ['chasse', /hunt|chase|charge|swoop|gulp|foxmouse|requin$|requinfuit|curee|eaglecatch/, ['violon', thR(.1), .085, 0], 'pas', 1],
  ['fete', /danse|parade|duet|^duo$|lambplay|carrousel|saut|rosace|spirale|pagure/, ['whistle', thG(.12), .08, 12], 'harpe'],
  ['merveille', /^(aurora|voielactee|couleurs|ffsync|blanchi|choeuraube|puits2)$/, ['choeur', thG(.27), .085, 0], 'celesta'],
  ['voyage', /^(envol|flux|trail|newherd|whale|essaim|remontee|semeur)$/, ['violon', thR(.22), .085, 0], 'cello']];
class BalladeIrlandaise {
  t = 0;
  n = {};

  evenement(k) { if (!sortieAudio || !sortieAudio.czM || !musique.cur || sndMode || sortieAudio.ctx.state !== 'running' || enPause || chargement.on || guideDiscret.on) return 0; const E = THE.find(e => e[1].test(k)), t0 = sortieAudio.ctx.currentTime; if (!E || t0 < this.t) return 0; const A = thA(), de = E[4] && A.m === 'maj' ? -2 : 0, [i, L, v, h] = E[2], su = !!MUI[i].s, t = Math.max(sortieAudio.czNext, t0) + .05, B = thBase(A) - 12 + h, Q = d => B - A.r + muD(A, d + de); let x = 0;
  L.forEach(([d, w], j) => { musique.nombre(i, Q(d), t + x, v * 1, su ? Math.min(2.9, w * (j === L.length - 1 ? 1.8 : .97)) : 0, -.2 + .4 * j / L.length); x += w; }); const D = x, bas = Q(0) - h;
  if (E[3] === 'pas') for (let j = 0; j * .15 < D; j++) musique.nombre('cello', bas - (j % 4 === 2 ? 2 : 0), t + j * .15, .05 * (j % 4 ? .6 : 1), .06, -.3); else if (E[3] === 'harpe') [0, 2, 4, 7, 9, 11, 14].forEach((d, j) => musique.nombre('harpe', bas + muD(A, d) - A.r, t + j * D / 8, .09, 0, .3)); else if (E[3] === 'celesta') [14, 11, 9, 7, 11, 14].forEach((d, j) => musique.nombre('celesta', bas + muD(A, d) - A.r, t + .3 + j * D / 7, .045, 0, -.5 + j * .2)); else { musique.nombre(E[3], bas, t, .06, Math.min(3, D), -.2); musique.nombre(E[3], Q(4) - h, t + .05, .04, Math.min(3, D), .2); }
  this.t = t0 + 38; this.n[E[0]] = (this.n[E[0]] || 0) + 1; musique.tais = t + D + .4; return E[0]; }

  /* le pont entre deux lieux : la harpe monte dans le nouveau ton, et l'air repart */
  pont() { const A = MA[musique.cur]; if (!A || !musique.bus || sndMode) return; const B = thBase(A) - 12, G = A.m === 'min' ? [0, 3, 5, 7, 10, 12, 15, 17, 19, 24] : [0, 2, 4, 7, 9, 12, 14, 16, 19, 24]; G.forEach((x, j) => musique.nombre('harpe', B + x, sortieAudio.ctx.currentTime + .25 + j * .13, .07 + .006 * j, 0, -.4 + j * .08)); sortieAudio.czNext = sortieAudio.ctx.currentTime + 1.75; this.p = (this.p || 0) + 1; }
}
const balladeIrlandaise = new BalladeIrlandaise();
 
 
/* chaque bête garde son timbre et son rythme, sur une cellule de l'air */
const THQ = { 3: [[0, 1, 2], [4, 5, 4]], 4: [[0, 1, 2, 4], [4, 5, 4, 2], [2, 1, 0, -2]], 5: [[0, 1, 2, 4, 2], [7, 8, 7, 5, 4]], 6: [[0, 1, 2, 4, 5, 4]] };
function thCellule(k, P) { const L = THQ[P[1].length]; if (!L) return P[1]; let h = 0; for (const x of P[0] + P[2]) h = (h * 31 + x.charCodeAt(0)) >>> 0; return L[h % L.length]; }
