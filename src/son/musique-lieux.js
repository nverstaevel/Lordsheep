/* ================= v202 : la musique des lieux =================
   Un seul air, celui de la ballade, et partout d'autres mains pour le jouer. La cornemuse douce sur les cimes, l'accordéon sur le rivage, la boîte à musique au fond du terrier.
   Sous la terre et sous l'eau, le son lui-même change : il s'étouffe, il résonne, il descend avec nous. */
Object.assign(MUI, {
  concertina: { d: 3, s: [1, .7, .62, .4, .34, .2, .16, .1, .06], br: .006, a: .06, vib: 6.1, vd: .0022 },
  uilleann: { d: 3.2, s: [.8, 1, .75, .62, .4, .3, .2, .13, .08], br: .008, a: .05, vib: 5, vd: .0035 },
  hang: { d: 3.4, f(P, f) { P(f, .8, 1.5); P(f * 2.003, .34, .9); P(f * 2.997, .16, .5); P(f * 5.1, .03, .08); }, a: .004 } });
Object.assign(MUL, { concertina: .16, uilleann: .14 }); Object.assign(MUCO, { concertina: [[700, .5, 260], [1700, .4, 500]], uilleann: [[900, .6, 260], [1900, .4, 420]] }); Object.assign(MUV, { concertina: .1, uilleann: .1, hang: .12 });
/* les lieux qui n'avaient pas encore leurs musiciens */
{ const L = (n, r, m, s, pad, mg, me, st, ba, x) => ({ n, r, m, s, b: 12, p: [0, 5, 3, 4, 0, 2, 3, 4], pad, ac: [mg, [], 0, .1], me: [me, 1, .1], ba, gb: ba, st, mg, hi: false, bo: 0, ...x }); Object.assign(MA, {
  cimes: L('Les cimes', 50, 'maj', .3, [.022, 900], 'harpe', 'uilleann', 'c', .06, { air: 2 }),
  tourbe: L('La tourbière', 45, 'min', .3, [.024, 620], 'harpe', 'ocarina', 'n', .055),
  racines: L('Sous les racines', 48, 'maj', .3, [.02, 520], 'guitare', 'boite', 'b', .06),
  grotte: L('La grotte', 45, 'min', .305, [.02, 760], 'harpe', 'hang', 'c', .06),
  braises: L('Sous le volcan', 41, 'min', .29, [.03, 420], 'oud', 'cello', 'v', .09),
  gel: L('Dans la glace', 52, 'maj', .305, [.018, 1300], 'harpe', 'verre', 'c', .045),
  sable: L('Sous le sable de la mer', 47, 'maj', .3, [.028, 480], 'harpe', 'vibra', 'b', .07, { air: 2, houle: 1 }) }); }
Object.assign(vaEcho, { cimes: 1, grotte: 1.4, gel: .8 });
/* les deux voix qui portent l'air, lieu par lieu ; ailleurs, la flûte et le violon */
class MusiqueDesLieux {
  ctx = null;
  z = 0;
  vu = {};
  n = 0;
  lp = 20000;
  ec = 0;

  /* le son traverse la terre, l'eau, la pierre */
  noeud() { const c = sortieAudio.ctx; if (this.ctx !== c) { const f = c.createBiquadFilter(), d = c.createDelay(1), g = c.createGain(), e = c.createGain(), l = c.createBiquadFilter(); f.type = l.type = 'lowpass'; f.frequency.value = 20000; f.Q.value = .4; l.frequency.value = 1900; d.delayTime.value = .43; g.gain.value = 0; e.gain.value = .42; f.connect(sortieAudio.czM); f.connect(g); g.connect(d); d.connect(l); l.connect(e); e.connect(d); l.connect(sortieAudio.czM); Object.assign(this, { ctx: c, f, g }); } return this.f; }

  avancer(now) { if (now < this.z || this.ctx !== sortieAudio.ctx) return; this.z = now + .25; const k = sousLaTerre.on && sousLaTerre.K ? sousLaTerre.K.fosse ? 'fosse' : mlSous[sousLaTerre.K.k] || 'racines' : plongee.on ? 'eau' : musique.cur === 'cimes' || musique.cur === 'mont' ? 'air' : ''; this.lp = k === 'fosse' ? lerp(5200, 1500, clamp(sousLaTerre.y / 7, 0, 1)) : ({ racines: 3400, sable: 2800, braises: 2600, grotte: 6500, gel: 9000, tourbe: 3200, abysses: 1900, eau: 5200 })[k] || 20000; this.ec = ({ grotte: .55, gel: .3, air: .14, fosse: .26, eau: .16, abysses: .24, braises: .12 })[k] || 0; this.f.frequency.setTargetAtTime(this.lp, now, .5); this.g.gain.setTargetAtTime(this.ec, now, .6);
  if (musique.cur && !this.vu[musique.cur]) { this.vu[musique.cur] = 1; if (++this.n === 6) Carnet.remarquer('airlieux', contemplation.vc); } }
}
const musiqueDesLieux = new MusiqueDesLieux();
const mlDuo = { mer: ['concertina', 'violon'], route: ['concertina', 'whistle'], mont: ['uilleann', 'cor'], cimes: ['uilleann', 'whistle'], tourbe: ['violon', 'ney'], racines: ['boite', 'whistle'], grotte: ['hang', 'choeur'], braises: ['cello', 'violon'], gel: ['verre', 'celesta'], sable: ['vibra', 'choeur'], fond: ['vibra', 'cello'], abysses: ['choeur', 'cello'], jungle: ['flute', 'kalimba'], mangrove: ['ocarina', 'concertina'], savane: ['kalimba', 'flute'], bush: ['ocarina', 'violon'], billabong: ['ocarina', 'cello'], desert: ['ney', 'oud'], glace: ['verre', 'violon'], toundra: ['ney', 'violon'], nuit: ['harpe', 'violon'], nuithiv: ['boite', 'choeur'] };
const mlSous = { grotte: 'grotte', glacier: 'gel', banquise: 'gel', lacgel: 'gel', volcan: 'braises', geyser: 'braises', fsable: 'sable', froche: 'sable', fcorail: 'sable', fabysse: 'abysses', tourbe: 'tourbe' }, mlBas = k => k in mlSV;
const mlSV = { grotte: 1, gel: 1, braises: 1, sable: 1, racines: 1, abysses: 1, fond: 1 };
function muLieu() { if (!chargement.on && sousLaTerre.on && sousLaTerre.K) return sousLaTerre.K.fosse ? sousLaTerre.Y > 3.4 ? 'abysses' : 'fond' : mlSous[sousLaTerre.K.k] || 'racines'; const w = muLieu1(); if (chargement.on || !contemplation.C.tod || ['fond', 'abysses', 'orage', 'aurore', 'glace'].includes(w) || positionDeVue.d > 22) return w; if (tourbiere.on && tourbiere.c.dot(contemplation.vc) > .975) return 'tourbe'; if (hauteMontagne.on && hauteMontagne.m.top.dot(contemplation.vc) > .985 && positionDeVue.d < 16.5 && !contemplation.C.nuit) return 'cimes'; return w; }
/* passer une porte change l'air tout de suite ; se promener, à la fin de la phrase */
const mlVite = (w, c) => mlBas(w) !== mlBas(c);
 
 
