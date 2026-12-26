/* ================= v90 : l'ambiance musicale =================
   Six timbres de plus, huit ambiances (les saisons, la pluie, le bush, deux nuits), une petite phrase pour chaque bête,
   la pluie et les lucioles qui jouent dans la tonalité, et de vrais silences pour écouter la planète. */
Object.assign(MUI, {
  marimba: { d: 1.5, f(P, f) { P(f, .8, .34); P(f * 3.93, .2, .09); P(f * 9.6, .05, .03); }, a: .002, c: .025 },
  boite: { d: 2.6, f(P, f) { P(f, .55, 1); P(f * 2.01, .12, .5); P(f * 5.4, .2, .22); P(f * 8.93, .09, .1); }, a: .002, c: .012 },
  cello: { d: 3.6, s: [1, .82, .5, .42, .3, .22, .14, .1, .07], br: .018, a: .17, vib: 5.1, vd: .0055 },
  choeur: { d: 4, s: [1, .5, .3, .2, .1, .05], br: .05, a: .55, vib: 5, vd: .006 },
  bourdon: { d: 3.8, s: [1, .28, .72, .3, .56, .2, .34, .12, .2, .08], br: .03, a: .2, vib: .8, vd: .002, tr: 3.85 },
  ocarina: { d: 2.4, s: [1, .08, .12, .02], br: .07, a: .06, vib: 5.4, vd: .006 },
});
Object.assign(MA, {
  printemps: { n: 'Le printemps', r: 55, m: 'maj', p: [0, 4, 5, 2, 3, 0, 3, 4], s: .26, b: 12, pad: [.018, 1200], ac: ['harpe', [[0, 0, 1], [2, 2, .55], [4, 3, .6], [6, 1, .75], [8, 2, .5], [10, 4, .6]], 0, .14], me: ['ocarina', 1, .1], ba: .045, or: ['celesta', 2, .03] },
  ete: { n: 'L’été', r: 50, m: 'mix', p: [0, 0, 3, 0, 6, 3, 0, 4], s: .39, b: 8, pad: [.018, 900], ac: ['guitare', [[0, 0, 1], [2, 2, .6], [3, 3, .5], [5, 1, .65], [6, 3, .5]], 0, .15], me: ['vibra', 1, .15], ba: .055 },
  automne: { n: 'L’automne', r: 45, m: 'min', p: [0, 3, 6, 2, 5, 3, 4, 0], s: .35, b: 12, pad: [.02, 760], ac: ['piano', [[0, 0, 1], [2, 1, .5], [4, 2, .6], [6, 3, .65], [8, 2, .5], [10, 1, .45]], 1, .11], me: ['cello', 1, .095], ba: .055 },
  pluie: { n: 'La pluie', r: 53, m: 'maj', p: [0, 2, 5, 4, 3, 0, 1, 4], s: .42, b: 8, pad: [.022, 720], ac: ['piano', [[0, 0, .9], [3, 2, .5], [5, 3, .45]], 0, .12], me: ['boite', 2, .085], ba: .05 },
  bush: { n: 'Le bush', r: 50, m: 'dor', pe: 1, p: [0, 0, 6, 0, 3, 0, 6, 0], s: .26, b: 8, pad: [.011, 700], bo: 1, ac: ['marimba', [[0, 0, 1], [2, 2, .6], [3, 3, .75], [5, 1, .6], [6, 4, .7]], 0, .15], me: ['ocarina', 1, .1], ba: .045, bour: 1, clap: 1 },
  nuitete: { n: 'La nuit d’été', r: 48, m: 'lyd', p: [0, 4, 1, 5, 3, 0, 1, 0], s: .43, b: 12, pad: [.022, 640], ac: ['guitare', [[0, 0, .9], [3, 2, .5], [6, 3, .55], [9, 2, .4]], 0, .11], me: ['vibra', 1, .12], ba: .05, or: ['boite', 2, .02] },
  nuithiv: { n: 'La nuit d’hiver', r: 47, m: 'dor', p: [0, 0, 3, 3, 5, 5, 6, 0], s: .5, b: 8, pad: [.026, 900], ac: ['boite', [[0, 4, .6], [3, 5, .4], [6, 3, .35]], 1, .055], me: ['choeur', 1, .075], ba: .07 },
  route: { n: 'La grande route', r: 54, m: 'maj', p: [0, 0, 4, 4, 5, 5, 3, 3], s: .3, b: 12, pad: [.02, 680], ac: ['guitare', [[0, 0, 1], [2, 2, .6], [4, 4, .7], [6, 1, .8], [8, 3, .6], [10, 4, .55]], 0, .115], me: ['flute', 1, .085], ba: .055, or: ['kalimba', 2, .03] },
  toundra: { n: 'La toundra', r: 45, m: 'dor', p: [0, 0, 3, 0, 5, 5, 3, 0], s: .36, b: 8, pad: [.026, 620], bo: 1, ac: ['harpe', [[0, 0, 1], [3, 2, .55], [5, 4, .6]], 0, .11], me: ['ney', 1, .075], ba: .055, bour: .5 },
  abysses: { n: 'Les grands fonds', r: 38, m: 'dor', p: [0, 0, 0, 5, 5, 3, 3, 0], s: .5, b: 8, pad: [.03, 420], bo: 1, ac: ['harpe', [[0, 0, .8], [5, 3, .4]], 0, .09], me: ['choeur', 1, .055], ba: .07, bour: .7 },
  mangrove: { n: 'La mangrove', r: 52, m: 'maj', p: [0, 0, 3, 4, 5, 3, 1, 4], s: .28, b: 12, pad: [.018, 720], ac: ['guitare', [[0, 0, 1], [3, 2, .6], [4, 4, .6], [7, 1, .7], [8, 3, .55], [10, 4, .5]], 0, .12], me: ['ocarina', 1, .075], ba: .055, or: ['kalimba', 2, .035], houle: 1 },
  jungle: { n: 'La jungle', r: 48, m: 'mix', p: [0, 0, 6, 3, 0, 4, 3, 0], s: .24, b: 12, pad: [.015, 760], ac: ['marimba', [[0, 0, 1], [2, 2, .6], [3, 4, .7], [5, 3, .5], [6, 1, .8], [8, 4, .6], [9, 2, .65], [11, 3, .45]], 0, .125], me: ['flute', 1, .095], ba: .05, or: ['kalimba', 2, .035] },
  billabong: { n: 'Le billabong', r: 50, m: 'dor', p: [0, 0, 3, 3, 6, 6, 0, 0], s: .46, b: 8, pad: [.024, 560], bo: 1, ac: ['marimba', [[0, 1, .7], [3, 3, .5], [5, 4, .4]], 0, .1], me: ['ocarina', 1, .075], ba: .06, bour: .6 },
});
/* le lieu d'abord, puis le temps qu'il fait, puis la saison et l'heure */
function muLieu1() { const w = muLieu0(), C = contemplation.C; if (chargement.on || !C.tod) return w; const ici = positionDeVue.d < 24 && bushAustralien.on && bushAustralien.c.dot(contemplation.vc) > .955; if (w === 'fond' && grandsFonds.on && grandsFonds.c.dot(contemplation.vc) > .97) return 'abysses'; if (['fond', 'orage', 'aurore', 'glace'].includes(w)) return w; if (ici) return C.nuit ? 'billabong' : 'bush'; if (!C.nuit && positionDeVue.d < 24 && jungle.on && jungle.c.dot(contemplation.vc) > .955) return 'jungle'; if (!C.nuit && positionDeVue.d < 24 && mangrove.on && mangrove.c.dot(contemplation.vc) > .97) return 'mangrove'; if (plongee.on && grandsFonds.on && grandsFonds.c.dot(contemplation.vc) > .97) return 'abysses'; if (positionDeVue.d < 24 && toundra.on && toundra.c.dot(contemplation.vc) > .96 && !C.nuit) return 'toundra'; if (!C.nuit && filsDuMonde.on && (filsDuMonde.B && filsDuMonde.B.st === 'vol' && filsDuMonde.B.M[0].p.dot(contemplation.vc) > .985 && positionDeVue.d < 26 || filsDuMonde.vk > .9 && !C.rain)) return 'route'; if (C.rain && !C.snow && !C.desert && w !== 'savane') return 'pluie'; if (w === 'nuit') return ecosysteme.si === 1 ? 'nuitete' : ecosysteme.si === 3 ? 'nuithiv' : 'nuit'; if (w === 'prairie' && ecosysteme.f < .62) return ['printemps', 'ete', 'automne', 'hiver'][ecosysteme.si]; return w; }
/* Pierre et le loup : à chaque famille son timbre et sa petite phrase. [instrument, degrés, pas, force, octave] */
const MUB = [
  [/^(boeufmusque|renne|lamantin|tapir|eleph|bear|wombat|boar|sanglier|blaireau|ours|bison|vautour)/, ['cor', [0, 0, 4, 2], .32, .09, 0]], [/^(loupblanc|jaguar|caiman|wolf|louveteau|lynx|requin|orque)/, ['cello', [0, 2, 1, 0], .34, .1, 0]], [/^(sourismoisson|macaque|renardpolaire|lemming|raton|tamanoir|agouti|fox|kit|fennec|ratel|otter|loutre|ornitho|hermine|echidne)/, ['bois', [7, 6, 7, 4, 2], .16, .085, 0]],
  [/^(violoniste|periophtalme|sapajou|dendrobate|rabbit|lievre|kangourou|gerboise|squirrel|frog|crapaud|hamster|vole|moufl)/, ['marimba', [0, 4, 7, 4, 9], .15, .14, 1]], [/^(emeu|suri|marmotte|castor|beaver)/, ['marimba', [0, 0, 2, 0, 4], .15, .13, 0]], [/^(deer|girafe|camel|ibex|bouquetin)/, ['cor', [0, 4, 7, 9], .28, .065, 1]], [/^(paresseux|capybara|sheep|lamb|flock|koala|hog|limace|escargot|tortue)/, ['bois', [4, 2, 4, 0], .3, .085, 0]],
  [/^(owl|coucou|hibou|grandpaon|sphinx)/, ['ney', [7, 7, 4], .36, .08, 0]], [/^(cachalot|requinbaleine|calmar|osedax|siphono|whale|baleine|phoque|manta)/, ['choeur', [0, 4, 2], .8, .08, 0]], [/^(peng)/, ['marimba', [0, 1, 2, 0, 2, 4], .14, .12, 1]], [/^(fish|saumon|sardine|dauphin|dolph|corail|poulpe|meduse|raie)/, ['vibra', [4, 7, 9, 11], .17, .11, 0]],
  [/^(morpho|colibri|coupefeuille|bf|ff|bee|ruche|ant|monarque|cigale|lucane|verluisant|chenille|araignee|pisaure|libellule|bousier|termitiere|grillon)/, ['celesta', [9, 11, 14, 11], .12, .06, 1]], [/./, null]];
function muBete(k) { if (!k || !sortieAudio || !sortieAudio.czM || !musique.cur || sndMode || sortieAudio.ctx.state !== 'running' || enPause) return 0; const t0 = sortieAudio.ctx.currentTime; if (t0 < (musique.bt || 0)) return 0; const A = thA(), v = vxDe(k), P = (MUB.find(([r]) => r.test(k)) || [])[1] || (v === 'birds' || ['kooka', 'crow', 'merle', 'geai', 'huppe', 'moineau', 'woodpecker', 'faucon', 'etourneau', 'grebe', 'tetras', 'duck', 'cacatoes', 'jardinier', 'indicateur', 'piqueboeuf', 'toucan', 'aras', 'jacana', 'ibisrouge', 'guepier'].includes(k) ? ['flute', [7, 9, 11, 9, 14], .14, .075, 0] : ['harpe', [0, 4, 7, 11], .17, .09, 0]);
  const c = 0, t = Math.max(sortieAudio.czNext, t0) + .04, o = 7 * P[4] + (A.r < 47 ? 7 : 0), su = !!MUI[P[0]].s; thCellule(k, P).forEach((d, j) => { let q = d + c; if (A.pe) { const z = ((q % 7) + 7) % 7; if (z === 3) q--; if (z === 6) q++; } musique.nombre(P[0], muD(A, q + o), t + j * P[2], P[3], su ? P[2] * (j === P[1].length - 1 ? 2.6 : .95) : 0, -.25 + .5 * j / P[1].length); }); musique.bt = t0 + 14; musique.tais = t + P[1].length * P[2] + .8; return P[0]; }
/* une scène vue : l'accord s'ouvre, sans bruit */
function muSourire() { if (!sortieAudio || !sortieAudio.czM || !musique.cur || sndMode || sortieAudio.ctx.state !== 'running' || enPause || sortieAudio.ctx.currentTime < (musique.so || 0)) return; const A = thA(), t = sortieAudio.czNext + .05; [4, 5, 7].forEach((d, j) => musique.nombre('boite', muD(A, d) + (A.r < 47 ? 12 : 0) + 12, t + j * .13, .04, 0, -.3 + j * .3)); musique.so = sortieAudio.ctx.currentTime + 25; }
/* ce que le temps ajoute à chaque pas : gouttes, lucioles, bourdon, bâtons */
function muVivant(A, t, s, c, F) { musique.ac = c; const C = contemplation.C || {}, M = musique.bus, T = A.b * A.s; if (chargement.on) return;
  if (C.rain && !C.snow && !plongee.on && musique.cur !== 'orage' && Math.random() < .3) musique.nombre('celesta', muAc(A, c, pick([3, 4, 5, 6])) + 12, t + rnd(0, A.s), rnd(.012, .032), 0, rnd(-.7, .7));
  if (C.nuit && !plongee.on && s % 4 === 2 && (contemplation.ff || []).some(f => f.p && f.p.dot(contemplation.vc) > .96) && Math.random() < .5) musique.nombre('boite', muAc(A, c, pick([4, 5, 6])) + 12, t, .016, 0, rnd(-.6, .6));
  if (A.bour && s === 0) { let m = muD(A, c); while (m > 45) m -= 12; musique.nombre('bourdon', m, t, .058 * A.bour * (F[1] ? 1 : .6), T * .96, 0); }
  if (A.clap && F[1] > .5 && (s === 0 || s === 3 || s === 6)) { tone('triangle', 2100, 1700, t, .045, .016 * (s ? .7 : 1), M, { a: .001, glide: .03 }); tone('sine', 1250, 1100, t, .06, .014, M, { a: .001 }); } }
/* --- Une voix pour chaque espèce --- */
let vT = 0, vF = null, vG = 1, vQ = 1;
const vo = (ty, a, b, d, v, o, at = 0) => tone(ty, a * vQ, (b || a) * vQ, vT + at, d, Math.max(.0002, v * vG), vF, o || {}), vh = (d, v, ty, f, o, at = 0) => hiss(vT + at, d, Math.max(.0002, v * vG), ty, f, vF, o || {}), vr = (n, f) => { for (let i = 0; i < n; i++) f(i); };
/* [attente mini, maxi, portée 0..1, cri, drapeaux : j le jour, n la nuit, m sous la mer, i minuscule] */
const VX = {
  sheep: [7, 16, .5, () => { const f = rnd(330, 450); vo('sawtooth', f, f * .88, .7, .03, { lp: 1150, bp: 1, q: 2.2, vib: 8, vd: f * .07, a: .05 }); vo('sawtooth', f * 2, f * 1.8, .6, .013, { lp: 2500, bp: 1, q: 3, vib: 8, vd: f * .1, a: .05 }); }],
  rabbit: [5, 12, .1, () => vr(5, i => vh(.03, .012, 'bandpass', 2600, { q: 3 }, i * .09)), 'i'],
  deer: [14, 30, .55, t => /cerf/i.test(t) && ecosysteme.si === 2 ? (vo('sawtooth', 130, 165, 1.7, .035, { lp: 620, bp: 1, q: 1.6, vib: 13, vd: 9, a: .3, glide: .8 }), vo('sawtooth', 160, 105, 1, .025, { lp: 520, bp: 1, q: 1.6, a: .08 }, 1.75)) : vo('triangle', 520, 640, .32, .022, { a: .05, glide: .15, lp: 1700 })],
  fox: [12, 26, .5, () => vr(3, i => { vo('sawtooth', 820, 520, .13, .024, { lp: 1700, bp: 1, q: 1.3, glide: .1 }, i * .24); vh(.1, .008, 'bandpass', 1500, {}, i * .24); })],
  wolf: [16, 34, .9, t => Horloge.faitNuit(contemplation.vc) || /chante|hurle/.test(t) ? (vo('sine', 310, 470, 2.4, .04, { a: .5, glide: .9, vib: 4.5, vd: 6 }), vo('triangle', 470, 330, 1.6, .02, { a: .3, glide: 1.4, lp: 1300 }, 1.7)) : vo('sawtooth', 105, 82, .7, .03, { lp: 420, vib: 21, vd: 9, a: .1 })],
  bear: [14, 30, .6, () => { vo('sawtooth', 92, 66, 1, .045, { lp: 340, vib: 11, vd: 8, a: .12 }); vh(.8, .014, 'lowpass', 500, { a: .2 }); }],
  camel: [12, 28, .5, () => { vo('sawtooth', 150, 115, 1.3, .03, { lp: 480, bp: 1, q: 1.4, vib: 17, vd: 14, a: .15 }); vo('sawtooth', 190, 125, .7, .02, { lp: 700, bp: 1, q: 2, vib: 14, vd: 10, a: .1 }, 1.1); }],
  peng: [6, 14, .5, () => vr(4, i => vo('sawtooth', 330 + 20 * (i % 2), 270, .19, .022, { lp: 1050, bp: 1, q: 2.6, vib: 36, vd: 40, a: .02 }, i * .23))],
  frog: [3, 8, .4, () => { const f = rnd(150, 230); vr(3, i => vo('sawtooth', f, f * .82, .08, .035, { lp: 760, bp: 1, q: 5 }, i * .14)); }],
  duck: [5, 12, .4, () => vr(pick([2, 3, 4]), i => vo('sawtooth', 510, 390, .11, .028 * (1 - i * .15), { lp: 1250, bp: 1, q: 2.6, glide: .08 }, i * .17))],
  swan: [14, 28, .55, () => { vo('sawtooth', 390, 520, .32, .02, { lp: 1200, bp: 1, q: 1.8, glide: .14, a: .03 }); vo('sawtooth', 470, 380, .4, .018, { lp: 1100, bp: 1, q: 1.8, a: .03 }, .42); }],
  whale: [11, 22, 1, () => { vo('sine', 190, 390, 3.4, .045, { a: .9, glide: 2.3, vib: 4, vd: 7 }); vo('sine', 400, 150, 3.4, .038, { a: .6, glide: 2.7, vib: 3, vd: 6 }, 3.1); vo('triangle', 95, 78, 3, .02, { a: .8 }, .4); }],
  dolph: [5, 12, .7, () => { vo('sine', 1900, 3500, .5, .018, { glide: .34, vib: 8, vd: 90, a: .03 }); vo('sine', 3300, 2300, .3, .012, { glide: .25, a: .02 }, .5); vr(12, i => vh(.025, .024, 'bandpass', 5600, { a: .002, q: 2 }, .9 + i * .042)); }],
  birds: [4, 10, .7, () => vr(5, () => { const f = rnd(1900, 3100); vo('sine', f, f * rnd(.8, 1.3), .1, .012, { glide: .07 }, rnd(0, .9)); }), 'j'],
  murm: [4, 8, .6, () => { vh(1.5, .02, 'bandpass', 1500, { a: .6, f1: 700, q: .7 }); vr(9, () => vo('sine', rnd(2600, 3900), rnd(2200, 3600), .05, .006, {}, rnd(0, 1.3))); }],
  owl: [12, 24, .7, () => { vo('sine', 405, 375, .55, .045, { a: .06, glide: .4 }); vo('sine', 395, 375, .18, .028, { a: .03 }, 1.05); vo('sine', 415, 355, 1, .04, { a: .06, glide: .9, vib: 21, vd: 16 }, 1.35); }, 'n'],
  vole: [6, 14, .1, () => vr(3, i => vo('sine', 4600, 3900, .04, .008, {}, i * .09)), 'i'],
  bat: [2, 6, .3, () => vr(6, i => vo('sine', 6900, 4700, .02, .006, {}, i * .055)), 'n'],
  crow: [8, 18, .7, () => vr(3, i => { vo('sawtooth', 610, 450, .2, .026, { lp: 1400, bp: 1, q: 1.7, vib: 60, vd: 60, glide: .16, a: .015 }, i * .34); vh(.16, .012, 'bandpass', 1500, { q: 1 }, i * .34); }), 'j'],
  eagle: [14, 28, .8, () => { vr(3, i => vo('sine', 2500 - i * 120, 1900, .22, .018, { glide: .18, vib: 14, vd: 70 }, i * .27)); vo('sine', 2350, 1500, .7, .016, { glide: .6, vib: 12, vd: 60 }, .85); }, 'j'],
  heron: [18, 36, .5, () => { vo('sawtooth', 250, 165, .42, .034, { lp: 850, bp: 1, q: 1.2, vib: 32, vd: 30 }); vh(.3, .012, 'bandpass', 1100); }],
  squirrel: [7, 16, .3, () => vr(7, i => vo('square', 1500, 850, .045, .012, { lp: 2800 }, i * .1 + (i > 3 ? .12 : 0)))],
  hog: [6, 14, .15, () => vr(6, i => vh(.06, .013, 'bandpass', 850 + 300 * (i % 2), { q: 2.5, a: .02 }, i * .14)), 'i'],
  boar: [6, 15, .5, () => vr(4, i => { vo('sawtooth', 118, 78, .15, .035, { lp: 430, vib: 24, vd: 14 }, i * .24); vh(.1, .008, 'bandpass', 700, {}, i * .24); })],
  woodpecker: [10, 22, .7, () => vr(9, i => vo('sine', 1700 - i * 45, 1250 - i * 40, .1, .02, { glide: .08 }, i * .125)), 'j'],
  otter: [6, 15, .35, () => { vo('sine', 1500, 2300, .13, .018, { glide: .1 }); vo('sine', 1700, 2500, .13, .016, { glide: .1 }, .2); vo('sine', 2100, 1500, .16, .012, { glide: .13 }, .4); }],
  lizard: [6, 15, .08, () => vh(.35, .012, 'highpass', 3800, { a: .1, q: .8 }), 'ij'],
  beaver: [9, 20, .4, () => { vr(6, i => vh(.05, .02, 'bandpass', 1500, { q: 4 }, i * .13)); vo('sine', 260, 90, .16, .05, { glide: .1 }, 1.05); vh(.35, .035, 'lowpass', 1500, {}, 1.05); }],
  bf: [4, 9, .05, () => vr(6, i => vh(.05, .006, 'bandpass', 500, { q: 1, a: .02 }, i * .1)), 'i'],
  ff: [4, 9, .1, () => vr(3, i => vo('sine', pick([2093, 2349, 2637, 3136]), 0, .9, .006, { a: .02 }, i * rnd(.2, .4))), 'n'],
  bee: [4, 9, .25, () => vo('sawtooth', 215, 235, 1.8, .009, { a: .4, vib: 26, vd: 10, lp: 900 }), 'ij'],
  jelly: [7, 15, .3, () => { vo('sine', 520, 610, 1.6, .012, { a: .6 }); vo('sine', 784, 700, 1.5, .008, { a: .7 }, .5); }],
  saumon: [5, 12, .35, () => { vh(.35, .035, 'bandpass', 1600, { q: .7, a: .015 }); vo('sine', 330, 760, .09, .02, { glide: .07 }, .05); }],
  truite: [6, 14, .2, () => { vo('sine', 420, 900, .08, .022, { glide: .06 }); vo('sine', 360, 700, .07, .012, { glide: .05 }, .16); }],
  martin: [8, 18, .55, () => vr(4, i => vo('sine', 4300, 3700, .09, .014, { glide: .07 }, i * .13)), 'j'],
  ibex: [10, 24, .5, () => { vh(.25, .024, 'highpass', 2200, { a: .02 }); vo('sawtooth', 560, 470, .4, .018, { lp: 1500, bp: 1, q: 2, vib: 10, vd: 34, a: .03 }, .45); }],
  vautour: [14, 30, .5, () => { vh(1.1, .02, 'bandpass', 1300, { q: 1.6, a: .2 }); vr(4, i => vo('sawtooth', 190, 150, .14, .012, { lp: 900, vib: 40, vd: 30 }, .2 + i * .2)); }, 'j'],
  gypaete: [14, 30, .6, () => { vo('sine', 1700, 2300, .5, .014, { glide: .3, a: .05 }); vo('sine', 2250, 1600, .6, .012, { glide: .5 }, .55); }, 'j'],
  bousier: [5, 12, .08, () => vr(4, i => vh(.09, .01, 'bandpass', 480 + i * 60, { q: 2, a: .03 }, i * .16)), 'i'],
  necro: [6, 14, .08, () => vr(5, i => vh(.03, .008, 'bandpass', 3300, { q: 5 }, i * .06)), 'i'],
  merle: [6, 15, .6, () => { let x = 0; vr(7, () => { const f = pick([1560, 1750, 1960, 2100, 2340, 2620]), d = rnd(.11, .28); vo('sine', f, f * rnd(.84, 1.18), d, .02, { a: .02, vib: 6, vd: 12 }, x); x += d + rnd(.02, .09); }); vr(4, i => vo('sine', rnd(3800, 5200), 4300, .035, .006, {}, x + i * .05)); }, 'j'],
  ver: [6, 14, .05, () => vr(3, i => vo('sine', 170, 240, .09, .014, { glide: .07, a: .02 }, i * .15)), 'i'],
  geai: [9, 20, .7, () => vr(2, i => { vo('sawtooth', 1450, 1000, .22, .02, { lp: 2700, bp: 1, q: 1.4, vib: 58, vd: 180, a: .01 }, i * .32); vh(.2, .02, 'bandpass', 2200, { q: 1.1 }, i * .32); }), 'j'],
  lynx: [14, 30, .5, () => { vo('sawtooth', 260, 420, .45, .022, { lp: 1000, bp: 1, q: 1.5, glide: .3, a: .08, vib: 26, vd: 18 }); vo('sawtooth', 420, 210, .7, .022, { lp: 900, bp: 1, q: 1.5, a: .04, vib: 28, vd: 20 }, .42); }],
  marmotte: [10, 22, .7, () => vo('sine', 2850, 2550, .24, .024, { glide: .18, a: .008 }), 'j'],
  blaireau: [8, 18, .3, () => vr(5, i => vo('sawtooth', 205, 160, .11, .022, { lp: 620, bp: 1, q: 1.6, vib: 30, vd: 20 }, i * .16))],
  coucou: [9, 20, .85, () => vr(2, i => { vo('sine', 660, 652, .22, .036, { a: .03 }, i * 1.15); vo('sine', 524, 518, .36, .036, { a: .03 }, i * 1.15 + .34); }), 'j'],
  tortue: [9, 20, .25, () => { vh(1, .02, 'bandpass', 620, { a: .35, q: .9 }); vr(4, i => vo('sine', rnd(300, 480), 700, .08, .01, {}, .8 + i * .1)); }],
  crabe: [5, 12, .12, () => vr(6, i => vo('triangle', 1500 + 500 * (i % 2), 900, .025, .02, {}, i * .085)), 'i'],
  coccinelle: [6, 14, .05, () => { vo('sawtooth', 330, 370, .5, .005, { lp: 1500, a: .1, vib: 32, vd: 14 }); }, 'i'],
  puceron: [6, 14, .05, () => vr(4, i => vo('sine', 2300 + i * 200, 0, .05, .005, { a: .01 }, i * .12)), 'i'],
  ant: [5, 12, .06, () => vr(14, () => vh(.025, .009, 'highpass', 4200, {}, rnd(0, .9))), 'i'],
  libel: [5, 11, .15, () => vo('sawtooth', 128, 142, .9, .011, { lp: 1500, a: .12, vib: 19, vd: 16 }), 'ij'],
  seal: [8, 18, .6, () => vr(3, i => vo('sawtooth', 215, 150, .34, .035, { lp: 640, bp: 1, q: 2, vib: 11, vd: 20, a: .05 }, i * .45))],
  suri: [5, 12, .35, () => vr(4, i => vo('sine', 940 + 60 * (i % 2), 820, .1, .016, { glide: .08, a: .015 }, i * .17)), 'j'],
  eleph: [12, 26, .85, () => { if (Math.random() < .55) { vo('sine', 46, 40, 2.4, .12, { a: .6, vib: 6, vd: 3 }); vo('sawtooth', 62, 54, 2.2, .1, { a: .5, lp: 420, vib: 14, vd: 5 }); } else { vo('sawtooth', 300, 530, .3, .028, { a: .03, glide: .2, lp: 1900, vib: 24, vd: 22 }); vo('sawtooth', 545, 390, .8, .032, { a: .03, glide: .65, lp: 2100, vib: 29, vd: 30 }, .25); } }],
  gardeboeuf: [8, 18, .3, () => vr(2, i => vo('sawtooth', 300, 240, .16, .018, { lp: 900, bp: 1, q: 1.7, vib: 34, vd: 26 }, i * .3)), 'j'],
  drongo: [6, 14, .5, () => { vr(5, i => vo('square', 1500 + 380 * (i % 3), 1300, .09, .01, { lp: 3400, glide: .07 }, i * .13)); vo('sine', 2300, 1500, .2, .016, { glide: .16 }, .72); }, 'j'],
  cobra: [6, 14, .3, () => vh(1.2, .03, 'highpass', 3400, { q: .7, a: .2 })],
  flamant: [4, 10, .6, () => vr(8, () => { const f = rnd(290, 400); vo('sawtooth', f, f * .75, .14, .015, { lp: 1200, bp: 1, q: 1.5, vib: 38, vd: 26 }, rnd(0, .9)); })],
  fou: [6, 14, .6, () => vr(6, i => vo('sawtooth', 440, 330, .1, .018, { lp: 1500, bp: 1, q: 1.6, vib: 44, vd: 36 }, i * .14)), 'j'],
  orque: [8, 18, .9, () => { vo('sine', 680, 1450, .5, .024, { a: .05, glide: .3 }); vo('triangle', 1250, 780, .7, .016, { a: .05, glide: .5 }, .55); vo('sine', 900, 2000, .3, .013, { a: .03, glide: .22 }, 1.3); }],
  requin: [9, 20, .5, () => { vo('sine', 52, 44, 1.1, .1, { a: .3 }); vo('sine', 55, 46, 1.2, .1, { a: .3 }, 1.4); }],
  thon: [6, 14, .4, () => vr(5, i => vh(.14, .022, 'bandpass', 900 + i * 90, { q: .9, a: .03, f1: 400 }, i * .11))],
  barracuda: [7, 16, .4, () => { vh(1.3, .022, 'bandpass', 700, { q: 1.6, a: .5, f1: 1900 }); vr(4, i => vo('sine', 2500, 2100, .05, .006, {}, .5 + i * .16)); }],
  poulpe: [8, 18, .3, () => vr(4, i => vo('sine', 210 - i * 14, 420, .13, .03, { glide: .1, a: .02 }, i * .2))],
  anguille: [6, 14, .2, () => vr(4, i => vh(.2, .014, 'bandpass', 1500 - i * 200, { q: 2.4, a: .08 }, i * .18)), 'mi'],
  langouste: [7, 16, .3, () => vr(3, i => vo('sawtooth', 82, 118, .22, .03, { lp: 820, vib: 46, vd: 34 }, i * .3)), 'm'],
  manta: [9, 20, .5, () => { vh(2, .028, 'lowpass', 420, { a: .9, f1: 160 }); vo('sine', 150, 118, 2, .03, { a: .8 }, .3); }],
  sardine: [5, 12, .4, () => vr(18, () => vh(.03, .016, 'bandpass', rnd(2000, 4200), { q: 4 }, rnd(0, 1)))],
  clown: [5, 12, .2, () => vr(4, i => vo('triangle', 540, 380, .05, .035, { glide: .04 }, i * .1)), 'm'],
  labre: [6, 14, .2, () => [1180, 1480, 1760, 1480].forEach((f, i) => vo('sine', f, f * 1.1, .1, .014, { a: .01 }, i * .11)), 'm'],
  perroquet: [5, 12, .3, () => vr(4, i => { vh(.09, .035, 'bandpass', 1900, { q: 2.5 }, i * .27); vh(.05, .02, 'highpass', 3500, {}, i * .27 + .05); }), 'm'],
  merou: [8, 18, .5, () => vr(3, i => vo('sine', 88, 58, .3, .08, { a: .02, glide: .2 }, i * .36)), 'm'],
  papillonp: [7, 16, .15, () => vr(3, i => vo('sine', 820, 1050, .05, .013, {}, i * .12)), 'm'],
  gobie: [5, 12, .15, () => { vo('triangle', 2600, 500, .025, .045); vr(3, i => vo('sine', 420, 380, .06, .015, {}, .3 + i * .1)); }, 'm'],
  pagure: [6, 14, .15, () => vr(4, i => { vo('triangle', 950, 620, .04, .028, {}, i * .15); vh(.05, .012, 'bandpass', 2300, { q: 3 }, i * .15); }), 'm'],
};
const VXM = new Set('cachalot calmar whale dolph orque requin thon barracuda poulpe manta sardine jelly tortue seal otter'.split(' ')), VXG = { ff: 3, sheep: 3.7, rabbit: 14, deer: 2.4, fox: 6.2, wolf: 6.6, bear: 3.3, camel: 3.7, peng: 9.5, frog: 9.2, duck: 7.8, swan: 6.2, whale: 1.7, dolph: 1.9, birds: 3.6, murm: 2.9, owl: 1.2, vole: 4.6, bat: 7.7, crow: 6.4, eagle: 2.2, heron: 3.9, squirrel: 3.2, hog: 13.8, boar: 5.4, woodpecker: 2.7, otter: 2.6, lizard: 2.1, beaver: 2.3, bf: 14, bee: 3.8, jelly: 1.6, saumon: 2.3, truite: 3.6, martin: 3.4, ibex: 2.4, vautour: 4.1, gypaete: 2.0, bousier: 14, necro: 14, merle: 1.9, ver: 6.2, geai: 5.4, lynx: 4.1, marmotte: 2.1, blaireau: 7.8, coucou: 2.1, tortue: 3.7, crabe: 2.3, coccinelle: 5.9, puceron: 5.3, ant: 6.6, libel: 4.2, seal: 5.6, suri: 2.3, eleph: 1.25, gardeboeuf: 9.6, drongo: 2.7, cobra: 0.8, flamant: 8.1, fou: 10.7, orque: 2.1, requin: 1.7, thon: 5.2, barracuda: 3.4, poulpe: 3.8, anguille: 7.1, langouste: 5.5, manta: 2.9, sardine: 11.8, clown: 2.3, labre: 2.0, perroquet: 4.1, merou: 2.5, papillonp: 3.4, gobie: 1.9, pagure: 2.6 };
const VXA = { morpho: 'bf', lambs: 'sheep', flock: 'sheep', louveteau: 'wolf', kit: 'fox', pengfile: 'peng', pengsea: 'peng', ruche: 'bee', ants: 'ant', adieu: 'eleph', monarque: 'bf', crapaud: 'frog', sphinx: 'bf', grandpaon: 'bf', canard: 'duck', moineau: 'birds', etourneau: 'birds', piqueboeuf: 'birds', indicateur: 'birds', fennec: 'fox', cacatoes: 'birds', jardinier: 'birds' }, vxDe = k => VX[k] ? k : VXA[k];
/* les voix de la savane et du bush */
Object.assign(VX, {
  guepier: [9, 20, .3, () => vr(4, i => vo('sine', 2050, 2500, .07, .011, { glide: .04, vib: 30, vd: 60 }, i * .13)), 'j'],
  boeufmusque: [14, 30, .5, () => { vo('sawtooth', 88, 70, 1.1, .02, { lp: 420, a: .12, glide: .8 }); vh(.5, .01, 'lowpass', 600, { a: .1 }, .9); }],
  loupblanc: [16, 34, .7, () => { vo('sine', 330, 520, 2.6, .016, { a: .5, glide: .9, vib: 4, vd: 6 }); vo('sine', 392, 590, 2.2, .01, { a: .5, glide: .8, vib: 4, vd: 6 }, .7); }, 'n'],
  renardpolaire: [14, 30, .3, () => vr(3, i => vo('triangle', 620, 430, .11, .014, { glide: .07 }, i * .2))],
  harfang: [16, 34, .5, () => vr(2, i => vo('sine', 270, 235, .5, .018, { a: .08, glide: .3 }, i * .8))],
  lemming: [10, 22, .15, () => vr(3, i => vo('sine', 3100, 2700, .05, .007, { glide: .03 }, i * .09))],
  lagopede: [12, 28, .3, () => vr(6, i => vh(.03, .036, 'bandpass', 900, { q: 3 }, i * .07))],
  renne: [9, 20, .3, () => vr(5, i => vh(.016, .048, 'bandpass', 1900, { q: 5 }, i * .24))],
  sterne: [10, 22, .3, () => vr(3, i => vo('square', 2500, 2050, .1, .006, { lp: 4200, glide: .07 }, i * .17))],
  cachalot: [10, 20, .8, () => { vr(9, i => vh(.012, .03, 'bandpass', 1500 + 200 * (i % 2), { q: 3 }, i * .19)); vo('sine', 62, 52, 1.6, .02, { a: .4 }, .3); }],
  calmar: [16, 34, .4, () => vo('sine', 130, 84, 1.8, .018, { a: .5, glide: 1.4 })],
  macaque: [16, 34, .4, () => vr(2, i => vo('triangle', 520, 700, .2, .013, { a: .03, glide: .12 }, i * .34))],
  remiz: [9, 20, .4, () => vr(2, i => vo('sine', 6200, 5100, .32, .008, { a: .05, glide: .3 }, i * .42))],
  sourismoisson: [12, 26, .12, () => vr(3, i => vo('sine', 4200, 3600, .04, .006, { glide: .03 }, i * .1))],
  crecerelle: [10, 22, .8, () => vr(6, i => vo('square', 2100, 2500, .07, .006, { lp: 3800, glide: .05 }, i * .12))],
  feulande: [.5, 1.3, 1, () => vr(5, i => vo('square', rnd(900, 2600), 240, .014, .012, { lp: 4200, glide: .01 }, i * rnd(.05, .13)))],
  milan: [10, 22, .8, () => vo('sine', 2100, 1500, .9, .008, { a: .08, glide: .8, vib: 26, vr: 9 })],
  perdrix: [10, 24, .4, () => vr(3, i => vo('square', 620, 520, .13, .009, { lp: 1500, a: .02, glide: .1 }, i * .24))],
  huitrier: [8, 20, .6, () => vr(4, i => vo('square', 2700, 2300, .11, .007, { lp: 4200, glide: .06 }, i * .2))],
  gravelot: [8, 18, .3, () => vr(2, i => vo('sine', 2500, 3100, .16, .008, { a: .02, glide: .12 }, i * .3))],
  macareux: [9, 20, .4, () => vo('sawtooth', 175, 130, .8, .02, { lp: 620, a: .1, vib: 12, vr: 7, glide: .6 })],
  mouette: [7, 16, .6, () => vr(3, i => vo('sawtooth', i ? 1250 : 1000, 860, .24, .008, { lp: 2800, a: .03, glide: .2 }, i * .26))],
  goeland: [9, 20, 1, () => vr(5, i => vo('sawtooth', 900 - i * 40, 620, .22, .009, { lp: 2300, a: .03, glide: .18 }, i * .28))],
  volcan: [3, 7, 1.6, () => { vh(1.8, .06, 'lowpass', 160, { a: .5, f1: 90 }); vr(3, i => vo('sine', rnd(70, 110), 52, .22, .03, { glide: .18 }, .3 + i * .35)); }],
  iguanemarin: [12, 28, .25, () => vh(.12, .03, 'highpass', 3200, { a: .004, f1: 1800 })],
  fregate: [8, 18, .6, () => vr(9, i => vo('square', 300, 260, .03, .01, { lp: 900 }, i * .07))],
  tortuegeante: [16, 34, .4, () => vh(1.1, .02, 'lowpass', 520, { a: .35, f1: 260 })],
  fauvettelisiere: [7, 16, .3, () => vr(7, i => vo('sine', rnd(2600, 4300), rnd(2400, 4600), .07, .012, { glide: .06 }, i * .085))],
  zebre: [14, 30, .4, () => [0, .16, .3, .5].forEach((d, i) => vo('sawtooth', i % 2 ? 620 : 980, i % 2 ? 980 : 540, i === 3 ? .3 : .11, .03, { glide: .1, lp: 1900 }, d))],
  gnou: [12, 28, .4, () => [0, .34].forEach((d, i) => vo('sawtooth', 128 - i * 10, 92 - i * 6, .26, .045, { glide: .2, lp: 620 }, d))],
  choucas: [12, 26, .3, () => [0, .22, .5].forEach((d, i) => vo('triangle', 2100 - i * 160, 1350, .1, .022, { glide: .09, lp: 3800 }, d + rnd(0, .05)))],
  pierreloutre: [2, 6, .16, () => { vo('triangle', rnd(1150, 1350), 620, .035, .05); vh(.03, .05, 'bandpass', 2400); }],
  loutremer: [16, 30, .4, () => { vo('triangle', 1500, 2300, .2, .035, { glide: .09, lp: 4200 }); vo('triangle', 2100, 1250, .26, .03, { glide: .16, lp: 3800 }, .26); }],
  gouttelette: [.3, .7, .1, () => { vo('sine', rnd(1500, 2100), 760, .07, .035); }],
  pouf: [2, 5, .2, () => { vh(.28, .05, 'lowpass', 700, { a: .02 }); }],
  sauterelle: [5, 11, .22, () => { for (let i = 0; i < 9; i++) vh(.03, .03, 'bandpass', 6200, { a: .004 }, i * .075); }],
  grue: [16, 34, .7, () => { for (let i = 0; i < 3; i++) vo('sawtooth', 560, 690, .34, .02, { lp: 1900, bp: 1, q: 2.2, vib: 26, vd: 34, a: .03 }, i * .42); vo('sawtooth', 700, 520, .5, .015, { lp: 1800, bp: 1, q: 2, vib: 26, vd: 30 }, 1.26); }],
  chocard: [12, 26, .5, () => { for (let i = 0; i < 3; i++) vo('sine', 2900, 2100, .16, .011, { a: .02, glide: .12 }, i * .24); }],
  autruche: [14, 30, .55, () => { vo('sine', 92, 84, .32, .1, { a: .06 }); vo('sine', 92, 84, .32, .1, { a: .06 }, .5); vo('sine', 88, 62, 1.3, .13, { a: .18 }, 1); }, 'j'],
  paradisier: [9, 20, .5, () => vr(4, i => vo('sawtooth', 1900 - i * 90, 1250, .13, .02, { lp: 3600, bp: 1, q: 3, vib: 46, vd: 160, a: .008 }, i * .24)), 'j'],
  oiseaulyre: [10, 22, .55, () => { vr(5, i => vo('sine', 1500 + 260 * (i % 3), 2300 - 180 * i, .12, .035, { a: .01, glide: .06 }, i * .17)); vr(7, i => vh(.03, .02, 'bandpass', 2600, { q: 4 }, .95 + i * .055)); }, 'j'],
  cincle: [8, 18, .35, () => vr(3, i => vo('sine', 5200, 4700, .05, .02, { a: .004 }, i * .13)), 'j'],
  violoniste: [7, 16, .12, () => vr(6, i => vh(.018, .011, 'bandpass', 2300 + 300 * (i % 2), { q: 4 }, i * .09)), 'i'],
  periophtalme: [8, 18, .2, () => vr(3, i => vo('sine', 260, 420, .06, .016, { glide: .05 }, i * .14))],
  ibisrouge: [12, 26, .4, () => vr(3, i => vo('sawtooth', 330, 260, .14, .014, { lp: 1100, bp: 1, q: 1.2, glide: .1, a: .01 }, i * .24)), 'j'],
  lamantin: [14, 30, .4, () => { vh(1.1, .014, 'lowpass', 900, { a: .25 }); vo('sine', 1500, 1900, .28, .009, { a: .05, glide: .2 }, 1.1); }],
  raton: [12, 26, .3, () => vr(5, i => vo('triangle', 640 + 90 * (i % 2), 500, .08, .016, { glide: .06 }, i * .1)), 'n'],
  jaguar: [16, 34, .6, () => vr(5, i => { vo('sawtooth', 96, 64, .2, .028, { lp: 420, a: .03, glide: .16 }, i * .3); vh(.16, .014, 'lowpass', 560, { a: .04 }, i * .3); })],
  capybara: [8, 18, .4, () => { vr(4, i => vo('sine', 640 + 60 * (i % 2), 820, .07, .014, { glide: .05 }, i * .1)); vo('sine', 700, 520, .3, .012, { glide: .25, a: .04 }, .5); }],
  caiman: [22, 44, .4, () => { vo('sawtooth', 58, 46, 1.1, .036, { lp: 240, a: .2, vib: 19, vd: 8 }); vh(.9, .01, 'lowpass', 380, { a: .3 }); }],
  paresseux: [20, 42, .3, () => vo('sine', 1050, 720, .8, .014, { a: .15, glide: .7 })],
  sapajou: [7, 16, .55, () => vr(4, i => vo('sawtooth', 1250 + 200 * (i % 3), 980, .08, .01, { lp: 3000, bp: 1, q: 1.3, glide: .06 }, i * .13)), 'j'],
  agouti: [12, 26, .25, () => vr(3, i => vo('sawtooth', 900, 620, .07, .012, { lp: 2200, bp: 1, q: 1.4, glide: .05 }, i * .12)), 'j'],
  toucan: [9, 20, .7, () => vr(5, i => vo('sawtooth', 560, 400, .13, .016, { lp: 1500, bp: 1, q: 1.6, glide: .1, a: .01 }, i * .25)), 'j'],
  aras: [9, 20, .75, () => vr(3, i => { vo('sawtooth', 1050, 780, .2, .013, { lp: 2800, bp: 1, q: 1.1, glide: .16, a: .02, vib: 37, vd: 60 }, i * .3); }), 'j'],
  colibri: [7, 15, .15, () => { vh(.5, .008, 'bandpass', 420, { q: 4, a: .1 }); vr(4, i => vo('sine', 4200, 3500, .03, .008, { glide: .02 }, .1 + i * .09)); }, 'j'],
  tapir: [16, 34, .4, () => vr(2, i => vo('sine', 1500, 2100, .32, .014, { a: .04, glide: .3 }, i * .5)), 'n'],
  tamanoir: [16, 34, .3, () => { vh(.6, .014, 'bandpass', 700, { a: .15, q: 1.2 }); vo('sawtooth', 120, 85, .5, .014, { lp: 460, a: .1 }, .5); }],
  dendrobate: [6, 13, .3, () => vr(9, i => vo('sine', 3100, 3300, .035, .009, {}, i * .075)), 'j'],
  coupefeuille: [8, 18, .08, () => vr(8, i => vh(.02, .008, 'bandpass', 3400, { q: 3 }, i * .06)), 'i'],
  jacana: [9, 20, .35, () => vr(5, i => vo('sawtooth', 1900, 1500, .05, .009, { lp: 3600, bp: 1, q: 1.4, glide: .04 }, i * .1)), 'j'],
  girafe: [16, 34, .5, () => { vo('sine', 88, 76, 2.4, .05, { a: .7, glide: 2 }); vo('triangle', 176, 152, 2.2, .012, { a: .7, glide: 2, lp: 420 }); }],
  fennec: [10, 22, .4, () => vr(4, i => vo('sawtooth', 1250, 820, .07, .02, { lp: 2600, bp: 1, q: 1.6, glide: .05 }, i * .16)), 'n'],
  gerboise: [8, 18, .1, () => vr(3, i => vo('sine', 3300, 3700, .05, .012, { glide: .04 }, i * .1)), 'ni'],
  ratel: [12, 26, .4, () => { vo('sawtooth', 135, 95, .7, .03, { lp: 520, bp: 1, q: 1.3, vib: 34, vd: 24, a: .05 }); vh(.5, .012, 'bandpass', 900, { a: .1 }); }],
  indicateur: [7, 15, .5, () => vr(6, i => { vh(.035, .02, 'bandpass', 2700, { q: 3 }, i * .085); vo('square', 1500, 1150, .03, .004, {}, i * .085); }), 'j'],
  kangourou: [12, 26, .4, () => vr(3, i => { vo('sawtooth', 210, 150, .1, .02, { lp: 700, bp: 1, q: 1.4 }, i * .24); vh(.09, .014, 'bandpass', 800, { q: 1 }, i * .24); })],
  koala: [16, 34, .5, () => vr(4, i => { vo('sawtooth', 78, 52, .42, .032, { lp: 380, vib: 23, vd: 12, a: .06 }, i * .62); vh(.3, .012, 'bandpass', 620, { a: .12, q: 1.4 }, i * .62 + .34); })],
  emeu: [12, 26, .6, () => vr(4, i => vo('sine', 92, 70, .3, .05, { a: .015, glide: .2 }, i * .34))],
  wombat: [12, 26, .25, () => vr(2, i => { vo('sawtooth', 160, 120, .2, .024, { lp: 520, bp: 1, q: 1.4, a: .03 }, i * .34); vh(.16, .012, 'lowpass', 600, { a: .04 }, i * .34); }), 'n'],
  echidne: [9, 20, .12, () => vr(5, i => vh(.06, .012, 'bandpass', 1500 + 300 * (i % 2), { q: 2 }, i * .13)), 'i'],
  ornitho: [10, 22, .2, () => { vo('sawtooth', 300, 220, .35, .016, { lp: 900, bp: 1, q: 2, vib: 27, vd: 40, a: .05 }); vh(.12, .01, 'bandpass', 1300, { q: 1 }, .42); }],
  kooka: [16, 34, .6, () => vr(4, i => vo('sawtooth', 620 + 60 * i, 470, .09, .016, { lp: 1700, bp: 1, q: 1.2, glide: .07 }, i * .15)), 'j'],
  cacatoes: [7, 15, .6, () => vr(3, i => { const f = rnd(1500, 1900); vo('sawtooth', f, f * .8, .12, .012, { lp: 3400, bp: 1, q: 1.2, glide: .09, a: .01 }, i * .19); vo('sine', f * .5, f * .45, .1, .006, {}, i * .19); }), 'j'],
  jardinier: [9, 20, .3, () => { vh(.35, .016, 'bandpass', 2300, { q: 7, a: .12 }); vr(3, i => vo('triangle', 1850 - i * 170, 1500, .05, .012, {}, .42 + i * .08)); }, 'j'],
  piqueboeuf: [7, 15, .3, () => vr(2, i => { vh(.16, .02, 'bandpass', 3300, { q: 5, a: .02 }, i * .24); vo('triangle', 2450, 2080, .13, .006, { a: .02 }, i * .24); }), 'j'],
}); Object.assign(VXG, { guepier: 5, boeufmusque: 4, loupblanc: 5, renardpolaire: 5, harfang: 5, lemming: 7, lagopede: 5, renne: 8, sterne: 6, cachalot: 4, calmar: 5, macaque: 5, remiz: 5, sourismoisson: 7, crecerelle: 5, milan: 4, perdrix: 5, huitrier: 5, gravelot: 6, macareux: 5, mouette: 4, goeland: 4, volcan: 3, iguanemarin: 1, fregate: 5, tortuegeante: 5, fauvettelisiere: 4, zebre: 4, gnou: 4, choucas: 4, pierreloutre: 4, loutremer: 4, gouttelette: 4, pouf: 4, sauterelle: 4, grue: 6, chocard: 5, autruche: 3, paradisier: 4, oiseaulyre: 4, cincle: 5, violoniste: 14, periophtalme: 5, ibisrouge: 4.5, lamantin: 5, raton: 4, jaguar: 3, capybara: 5, caiman: 3, paresseux: 4, sapajou: 8, agouti: 10, toucan: 4.5, aras: 4, colibri: 6, tapir: 4, tamanoir: 6, dendrobate: 6, coupefeuille: 14, jacana: 10, girafe: 1.6, fennec: 5, gerboise: 6, ratel: 6, indicateur: 5, kangourou: 6, koala: 3.4, emeu: 1.6, wombat: 6.5, echidne: 10, ornitho: 7, kooka: 5, cacatoes: 3.6, jardinier: 6, piqueboeuf: 2.9 }); for (const k of ['piqueboeuf', 'indicateur', 'fennec', 'cacatoes', 'jardinier']) delete VXA[k];
/* un bus par cri : à gauche ou à droite selon l'écran, plus doux au loin */
function muPan(p, F) { const c = sortieAudio.ctx; if (!p || !c.createStereoPanner) return F; _zt.copy(p).multiplyScalar(R * (1 + Math.max(0, Planete.altitude(p)))).project(camera); const g = c.createStereoPanner(); g.pan.value = clamp(_zt.x * .75 || 0, -.8, .8); g.connect(F); return g; }
/* chaque voix mesurée, puis ramenée vers la même place : les géants un peu devant, les petits un peu derrière */
const VXN = { deer: 0.79, wolf: 0.53, hog: 1.43, lizard: 0.8, bf: 1.64, bee: 0.67, coucou: 0.57, requin: 0.43, barracuda: 1.26, anguille: 1.41, manta: 0.44, papillonp: 1.32, lemming: 1.25, renne: 1.57, cachalot: 0.72, macaque: 0.75, sourismoisson: 1.45, feulande: 2.59, mouette: 1.26, volcan: 0.66, gnou: 0.52, pierreloutre: 0.62, gouttelette: 0.42, sauterelle: 1.31, lamantin: 0.79, jaguar: 0.7, caiman: 0.47, sapajou: 1.58, toucan: 1.96, colibri: 1.4, tamanoir: 0.59, coupefeuille: 1.5, girafe: 0.46, indicateur: 1.68, koala: 0.52, wombat: 0.8, cacatoes: 1.44, piqueboeuf: 1.39, bear: 0.61, whale: 0.7, owl: 0.69, squirrel: 1.29, boar: 0.53, beaver: 0.64, ff: 0.78, necro: 1.49, ver: 0.46, tortue: 1.27, ant: 1.3, seal: 0.72, eleph: 1.5, orque: 0.73, poulpe: 0.54, langouste: 0.65, sardine: 1.37, labre: 1.41, merou: 0.32, loupblanc: 0.69, harfang: 0.46, lagopede: 1.78, calmar: 0.42, crecerelle: 1.33, macareux: 0.55, iguanemarin: 1.77, tortuegeante: 1.26, zebre: 0.68, choucas: 0.77, loutremer: 0.5, pouf: 0.55, violoniste: 1.31, ibisrouge: 1.73, capybara: 0.65, paresseux: 0.61, agouti: 1.34, aras: 1.59, tapir: 0.68, dendrobate: 1.25, jacana: 1.66, fennec: 1.53, ratel: 0.72, emeu: 0.6, echidne: 1.79, kooka: 1.59 };
/* quand une bête parle, la musique s'efface un instant */
function muEfface(v) { if (!sortieAudio || !sortieAudio.czM || sndMode || v < .25) return; const t = sortieAudio.ctx.currentTime, b = .55 * confortDeVue.vm, g = sortieAudio.czM.gain; if (t < (musique.ef || 0)) return; musique.ef = t + 2.2; g.setTargetAtTime(b * (1 - .26 * Math.min(1, v)), t, .12); g.setTargetAtTime(b, t + 1.2, .5); }
 
function muVoix(d) { chantsQuiSeRepondent.jouer(sortieAudio.ctx.currentTime); if ((musique.vt -= d) <= 0) { musique.vt = 1.4; const z = clamp((positionDeVue.d - 13) / 20, 0, 1), L = [], aj = (S, k) => { let b = null, bd = .9; for (const e of S) { const d = e.p.dot(contemplation.vc); if (d > bd) { bd = d; b = e; } } return b ? [{ k, p: b.p, t: '' }] : []; }; for (const e of [...contemplation.lookAll(), ...aj(contemplation.flocks.filter(f => f.st === 'fly' && !f.murm), 'birds'), ...aj(contemplation.flocks.filter(f => f.murm), 'murm'), ...aj(betes.bats, 'bat'), ...aj(contemplation.bf, 'bf'), ...aj(contemplation.ff, 'ff'), ...aj(reveries.jelly, 'jelly')]) { const k = vxDe(e.k), X = VX[k]; if (!X || !e.p) continue; const a = Math.acos(clamp(e.p.dot(contemplation.vc), -1, 1)), r = .1 + .34 * X[2], f = X[4] || ''; if (!(a <= r) || f.includes('m') && !plongee.on || plongee.on && !f.includes('m') && !VXM.has(k)) continue; if (z * 1.15 > .25 + X[2]) continue; const n = Horloge.faitNuit(e.p); if (n && f.includes('j') || !n && f.includes('n')) continue; L.push([k, e.p, e.t, (1 - .75 * a / r) * (1 - z * (1.05 - X[2]) * .85), confortDeVue.fol && confortDeVue.fol.p === e.p]); }
    musique.V = L; }
  if (leSilence.t > 0 || leSilence.r > 0) { musique.vg = Math.max(musique.vg, .6); return; } if ((musique.vg -= d) > 0 || !musique.V.length) return; const now = sortieAudio.ctx.currentTime, P = musique.V.filter(v => (musique.n[v[0]] || 0) < now); if (!P.length) { musique.vg = .5; return; }
  const v = P.find(v => v[4]) || pick([...new Set(P.map(v => v[0]))].map(k => P.filter(v => v[0] === k)).map(pick)), X = VX[v[0]]; Sons.voix(v[0], v[1], v[2], v[3]); musique.n[v[0]] = now + rnd(X[0], X[1]) * (v[4] ? .6 : 1); musique.vg = (concertDuMonde.on ? 2.6 : 1) * (contemplation.C.aube ? rnd(.7, 1.8) : rnd(1.1, 3)); }
/* les fonds : feuillage, cigales, grondement sous la mer */
function muFonds(now) { if (!sortieAudio.muL) { sortieAudio.muA = sortieAudio.ctx.createBiquadFilter(); sortieAudio.muA.type = 'lowpass'; sortieAudio.muA.frequency.value = 20000; sortieAudio.amb.disconnect(sortieAudio.master); sortieAudio.amb.connect(sortieAudio.muA); sortieAudio.muA.connect(sortieAudio.master); sortieAudio.muS = sortieAudio.ctx.createGain(); sortieAudio.muS.gain.value = .8; sortieAudio.muS.connect(sortieAudio.master); sortieAudio.muL = { f: bed('bandpass', 3400, .5), c: bed('bandpass', 5200, 7), o: bed('lowpass', 190, .6) }; sortieAudio.muL.o.g.disconnect(); sortieAudio.muL.o.g.connect(sortieAudio.muS); }
  const C = contemplation.C, L = sortieAudio.muL, z = 1 - clamp((positionDeVue.d - 13) / 16, 0, 1), dv = plongee.on ? 1 : 0, S = (g, v, k = .7) => g.gain.setTargetAtTime(v, now, k); sortieAudio.muA.frequency.setTargetAtTime(dv ? 600 : paysageSonore.air(), now, .4); sortieAudio.muS.gain.setTargetAtTime(sndMode < 2 ? .8 * confortDeVue.vn : 0, now, .3);
  const g = .5 + .5 * Math.sin(now * .55) * Math.sin(now * .23 + 1); S(L.f.g, C.forest && !C.winter ? .02 * z * (.35 + g + orages.gust * .8) : 0, .9); const ci = (C.jour && C.summer && (C.forest || C.desert || C.sheep) && !C.rain) ? z : 0; S(L.c.g, ci * .024 * grandEte.sonner(now), .06); S(L.o.g, dv * (.22 + .06 * Math.sin(now * .5)), .8); }
/* le son attend un geste, n'importe lequel ; les écrans tactiles ne le donnent qu'au moment où le doigt se lève */
function muGeste() { if (PAGE !== 'cozy' || sortieAudio && sortieAudio.ctx.state === 'running') return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} audioInit(); if (sortieAudio && sortieAudio.ctx.state !== 'running') { const r = sortieAudio.ctx.resume(); if (r && r.then) r.then(muPret, () => {}); } muPret(); }
function muPret() { const b = $('czMus'), ok = !!sortieAudio && sortieAudio.ctx.state === 'running'; b.hidden = ok || sndMode === 2; $('ldM').hidden = ok; return ok; }
function muEcoute() { if (PAGE === 'cozy') for (const k of ['pointerup', 'touchend', 'mousedown', 'click', 'keydown', 'pointerdown']) addEventListener(k, muGeste, true); }
 
/* --- Plein écran. Là où le navigateur le refuse (iPhone, page intégrée), on efface au moins tout ce qui dépasse --- */
class SonsDAmbiance {
  on = 0;
  imm = 0;
  w = null;

  demarrer() { const cz = PAGE === 'cozy';
  const s = $('czpMu'); s.innerHTML = '<option value="auto">auto</option><option value="concert">Le concert</option>' + Object.keys(MA).map(k => `<option value="${k}">${MA[k].n}</option>`).join(''); s.addEventListener('change', () => musique.choisir(s.value, 1)); $('czpVa').addEventListener('input', e => { musique.va = e.target.value / 100; store.set('czVa', musique.va); });
  $('czpLu').addEventListener('input', e => ambianceLumineuse.choisir(e.target.value / 100, 1)); store.get('czLu').then(x => { if (typeof x === 'number') ambianceLumineuse.choisir(x); }); store.get('czMu').then(k => { if (k) musique.choisir(k); }); store.get('czVa').then(x => { if (typeof x === 'number') { musique.va = clamp(x, 0, 1.5); $('czpVa').value = musique.va * 100; } });
  addEventListener('visibilitychange', () => { if (!sortieAudio) return; if (document.hidden) sortieAudio.ctx.suspend(); else sortieAudio.ctx.resume().then(muPret, () => {}); if (!document.hidden && this.on) this.veiller(); });
  for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(k, () => { const d = document, on = !!(d.fullscreenElement || d.webkitFullscreenElement); if (this.imm && !on) return; this.mettre(on); });
  $('czFs').addEventListener('click', fsVa); $('czpFs').addEventListener('click', fsVa); $('czMus').addEventListener('click', muGeste);
  /* certains navigateurs laissent la musique partir seule : on essaie */
  if (cz) { audioInit(); if (sortieAudio) sortieAudio.ctx.onstatechange = muPret; muPret(); } }

  veiller() { if (this.on && navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { this.w = w; if (!this.on) w.release(); }, () => {}); }

  mettre(v) { this.on = v ? 1 : 0; if (!v) this.imm = 0; document.body.classList.toggle('czfs', !!v); $('czFs').setAttribute('aria-pressed', v ? 'true' : 'false'); $('czFs').title = $('czpFs').querySelector('i').textContent = v ? 'Quitter le plein écran' : 'Plein écran'; if (v) this.veiller(); else if (this.w) { this.w.release().catch(() => {}); this.w = null; } }
}
var sonsDAmbiance = new SonsDAmbiance();
 
 
function fsVa() { const d = document, e = d.documentElement; if (sonsDAmbiance.on) { if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); sonsDAmbiance.mettre(0); return; }
  if (!$('czPanel').hidden) czPanel(false); const non = () => { sonsDAmbiance.imm = 1; sonsDAmbiance.mettre(1); contemplation.noteQ.unshift('Le navigateur garde sa barre : tout le reste s’efface. Échap ou ⛶ pour revenir'); }, f = e.requestFullscreen || e.webkitRequestFullscreen; if (!f) return non(); try { const r = f.call(e, { navigationUI: 'hide' }); if (r && r.then) r.then(() => sonsDAmbiance.mettre(1), non); } catch (x) { non(); } }
function czAudio(now) {
  if (!sortieAudio.czM) czAudioInit(); musique.dessinerMusique(now); if (chargement.on || !commence) return;
  if (enPause || sndMode === 2) return;
  const C = contemplation.C, A = sortieAudio.amb, d = .04, sea = (sortieAudio.st || {}).sea; if ((musique.st2 -= d) <= 0) { musique.st2 = .12; muFonds(now); } muVoix(d); paysageSonore.sonner(d, now);
  if (plongee.on) return;
  if ((C.jour || C.aube) && sea && !C.winter && (sortieAudio.czGull -= d) <= 0) { sortieAudio.czGull = rnd(9, 20); const t = now + .03; for (let k = 0; k < 3; k++) tone('sawtooth', 1500, 950, t + k * .28, .26, .015, A, { lp: 2600, bp: 1, q: 3, glide: .22, vib: 11, vd: 35 }); }
  if ((C.aube || C.jour) && !C.winter && !C.rain && !sea && !C.desert && !C.polar && (sortieAudio.czBb -= d) <= 0) { sortieAudio.czBb = rnd(4, 9) / (C.aube ? 2.5 : 1); const t = now + .03, F = muPan(Sphere.decaler(contemplation.vc, rnd(.05, .3), rnd(0, TAU), new V3()), A); let f = rnd(1700, 2600); for (let k = 0; k < Math.floor(rnd(4, 7)); k++) { const f1 = f * rnd(.8, 1.3); tone('sine', f, f1, t + k * rnd(.12, .2), .11, .02, F, { glide: .09 }); f = clamp(f1, 1500, 3400); } }
}
 
