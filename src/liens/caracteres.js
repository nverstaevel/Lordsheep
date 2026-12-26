/* ================= v127 : les caractères =================
   Le journal disait déjà que Flocon est curieuse et Brume rêveur. Maintenant cela se voit : chacun a ses envies, son regard, son ami et son coin préféré. */
class Caracteres extends Systeme {
  on = 1;
  n = {};
  vus = {};
  t = 0;
  pr = null;

  constructor() { super('CAR'); }

  recommencer() { this.n = {}; this.vus = {}; }

  vivre(dt) { this.t += dt; /* si une autre histoire l'emmène, l'envie s'oublie */ if ((this.gc = (this.gc || 0) - dt) <= 0) { this.gc = 1; for (const M of [Z2.flock, CZ.walkers, Z2.foxes, Z2.wolves]) for (const e of M) if (e.cra && this.t - (e.cra.vu ?? (e.cra.vu = this.t)) > 1.5) { const s = e.st, t = e.t; caFin(e); e.st = s; e.t = t; } } }

  relire(L) { /* le suivi dit ce que la bête a en tête */ for (const o of L) { const e = o.o && o.o.cra ? o.o : null; if (e && e.cra.ph) o.t = cap(CADIT[e.cra.k]); } }

  compterVies(a) { for (const [k, M] of [['sheep', Z2.flock], ['deer', CZ.walkers], ['fox', Z2.foxes]]) for (const e of M) if (e.cra && e.cra.ph && e.p.dot(CZ.vc) > .3) { a(k, e.p, 7, e); } }

  /* qui passe avant le reste de sa vie, tant que rien ne presse */
  tenir(k, e, dt) { const c = e.cra; if (!this.on || !ME.on || MT.play) { if (c) caFin(e); return false; }
  if (!c) { if (!e.me) return false; if (e.crv === undefined) e.crv = rnd(4, 45); if ((e.crv -= dt) > 0) return false; e.crv = rnd(6, 14); if (e.p.dot(CZ.vc) < .8 || !caLibre(k, e)) return false; const n = caNom(e); if (!n) return false; const soir = e.p.dot(sunDir) < .3, L = CAE[n]; const q = soir && Math.random() < .5 ? 'coin' : pick(L); return !!caLance(k, e, q); }
  if (e.al > 0 || e.run > 0 || e.adieu || e.duel || (e.rg && e.rg.rn) || c.o && (c.o.dead || c.o.alive === false) || k === 'wolf' && !(Z2.pack && Z2.pack.st === 'rest') || k !== 'wolf' && k !== 'fox' && Horloge.faitNuit(e.p) || WX.entrer(e.p, 'blizzard')) { caFin(e); return false; }
  const K = CAK[k], ok = K.ok(e), q = c.q; c.t += dt; c.vu = this.t; e.moving = 0; q.h = q.y = q.f = q.as = undefined;
  const va = (p, d, v = K.v) => { if (c.ph) return true; if (Sphere.distance(e.p, p) <= d || c.t > 14) { c.ph = 1; c.t = 0; e.done = false; this.noterVu(c.k, e); return true; } e.st = 'walk'; if (c.o) e.stall = Math.min(e.stall || 0, 2); if (Animal.marcherVers(e, p, v, dt, ok) || e.done) { e.done = false; c.ph = 1; c.t = 0; if (Sphere.distance(e.p, p) > d + .05) { caFin(e); return false; } this.noterVu(c.k, e); } return false; };
  const pose = s => { e.st = k === 'fox' ? 'sit' : s; if (k === 'fox') e.t = 1; };
  const t = c.t, tourne = p => Animal.orienter(e, p, Math.min(1, dt * 2.6));
  if (c.k === 'approche') { const p = c.o.p; if (!va(p, K.d + .008, K.v * (c.t < 1 ? .4 : .75))) { q.h = -.05; q.y = 0; return true; } if (!e.cra) return false; tourne(p); pose('idle'); /* le cou s'étire, le museau hésite, et le moindre rien fait reculer d'un pas */ const u = Math.sin(t * 1.5); q.h = .35 + .3 * u; q.y = .18 * Math.sin(t * 2.3); if (!c.sur && t > c.d * .45) { c.sur = 1; if (k === 'sheep') e.hop = .42; } }
  else if (c.k === 'guette') { if (c.p && !va(c.p, .013, K.v * .6)) { q.h = -.25; q.y = 1.1 * Math.sin(t * 2.2); return true; } if (!e.cra) return false; c.ph = 1; pose('idle'); q.h = -.42; const n = Math.floor(t / 1.2); q.y = [1.15, -1.15, .5, -1, .9, 0][n % 6] * c.s; }
  else if (c.k === 'touffe') { if (!va(c.p, .022, K.v * 1.3)) { q.h = .3; return true; } if (!e.cra) return false; tourne(c.p); pose('graze'); q.h = 1.5 + .1 * Math.sin(t * 9); q.y = .12 * Math.sin(t * 1.1); if (c.g) c.g.amount = Math.max(.05, c.g.amount - dt * .012); if (Math.random() < dt * 1.5) burst(0, e.p, ['#8ccf5a', '#b6e07a'], 1, .35, .6, .6, .018, 2); }
  else if (c.k === 'contemple') { /* face au soleil qui baisse, ou à la lune */ pose('idle'); c.ph = 1; this.noterVu(c.k, e); _caA.copy(sunDir).multiplyScalar(e.p.dot(sunDir) > -.1 ? 1 : -1).addScaledVector(e.p, .3).normalize(); tourne(_caA); q.y = .1 * Math.sin(t * .4); q.h = -.3 - .06 * Math.sin(t * .7); }
  else if (c.k === 'plante') { pose('idle'); c.ph = 1; this.noterVu(c.k, e); q.h = -.12; q.y = 0; if (Math.sin(t * 1.3) > .93) { q.h = .35; } if (e.rg && Math.sin(t * 1.3) > .97) e.rg.a = Math.max(e.rg.a, .3); }
  else if (c.k === 'gambade') { c.ph = 1; this.noterVu(c.k, e); c.a += dt * 2.1 * c.s; Sphere.decaler(c.c, c.bute ? .026 : .045, c.a, _caB); if (!ok(_caB)) { c.s = -c.s; c.c.copy(e.p); c.a += Math.PI; if ((c.bute = (c.bute || 0) + 1) > 6) { caFin(e); return false; } return true; } e.st = 'walk'; Animal.marcherVers(e, _caB, K.v * 3.1, dt, ok); q.g = .8; q.h = -.25 + .3 * Math.sin(t * 6); q.y = .35 * Math.sin(t * 4); if (k === 'sheep' && !(e.hop > 0) && Math.random() < dt * .9) e.hop = .85; }
  else if (c.k === 'invite') { if (!va(c.o.p, K.d + .012, K.v * 1.8)) return true; if (!e.cra) return false; tourne(c.o.p); pose('idle'); q.h = .75 * Math.max(0, Math.sin(t * 2.6)); q.y = .5 * Math.sin(t * 5.2); if (k === 'sheep' && !(e.hop > 0) && t > 1.2 && Math.random() < dt) e.hop = .85; if (t > 3) { const o = c.o; caFin(e); caLance(k, e, 'gambade', { s: 1, d: 6 }); if (caLibre(k, o) && !o.cra) caLance(k, o, 'gambade', { s: 1, d: 5.5 }); if (e.cra && o.cra) { o.cra.c = e.cra.c; o.cra.a = e.cra.a + Math.PI; } return true; } }
  else if (c.k === 'repos') { c.ph = 1; this.noterVu(c.k, e); if (k === 'fox') pose('sit'); else e.st = 'rest'; q.h = .05 + .05 * Math.sin(t * 5); q.f = k === 'fox' ? 0 : 1; q.y = .3 * Math.sin(t * .35); }
  else if (c.k === 'coin') { if (!va(c.p, .016)) return true; if (!e.cra) return false; if (k !== 'fox') { e.st = 'rest'; q.f = 1; } else pose('sit'); q.h = t < 3 ? .3 * Math.sin(t * 2) : -.05; q.y = .25 * Math.sin(t * .4); }
  else if (c.k === 'blotti' || c.k === 'ami') { const o = c.o; if (!c.sec) { if (!o.cra && caLibre(k, o)) { caLance(k, o, c.k, { o: e, sec: 1, d: c.d }); if (o.cra) o.cra.ph = 1; } } if (c.sec && (!o.cra || o.cra.o !== e)) { caFin(e); return false; }
    if (c.sec) { /* celui qui attend tourne la tête vers celui qui vient */ pose('idle'); caCote(e, o, q, t, .8); if (o.cra.ph) { if (o.cra.k === 'blotti' && k !== 'fox') { e.st = 'rest'; q.f = 1; q.h = .1; } else if (o.cra.v === 'museau') { tourne(o.p); q.y = 0; q.h = .12 + .05 * Math.sin(t * 2.1); } else if (o.cra.v === 'beche') { const u = Math.sin(t * .8 + 2) > -.2; q.h = u ? .3 + .07 * Math.sin(t * 8.3) : -.05; if (!u) q.y *= .2; } else q.h = .1 + .12 * Math.sin(t * 1.7); } }
    else { let v = c.k === 'blotti' ? 'cote' : c.v || 'cote', cib = toOu(k, e, o, v, new V3()); if (!ok(cib) && v === 'museau') cib = toOu(k, e, o, v = c.v = 'cote', cib); if (!ok(cib)) { cib.addScaledVector(o.p, -2 * o.p.dot(cib)).negate().normalize(); if (!ok(cib)) { caFin(e); return false; } } if (!va(cib, .013, K.v * 1.25)) return true; if (!e.cra) return false; if (c.t < 8) e.seBlottir(cib, dt, ok);
      if (v === 'museau') { tourne(o.p); pose('idle'); q.y = 0; q.h = .1 + .06 * Math.sin(t * 2.6); if (c.t > 1 && !c.vm) { c.vm = 1; TOU.noterVu('toumuseau', e); } if (c.passe && c.t > 5) { const f = c.passe; c.passe = 0; f(); } if (e.cra === c && c.t > c.d * .6) { caFin(e); return false; } return true; }
      if (v === 'beche') { _caA.copy(e.p).addScaledVector(o.head, -.1).normalize(); tourne(_caA); pose('idle'); caCote(e, o, q, t, 1); const u = Math.sin(t * .8) > -.3; q.h = u ? .3 + .08 * Math.sin(t * 9) : -.05; if (!u) q.y *= .2; if (c.t > 2 && !c.vm) { c.vm = 1; TOU.noterVu('toubeche', e); } if (c.t > c.d) { caFin(e); return false; } return true; } /* côte à côte, dans le même sens */ _caA.copy(e.p).addScaledVector(o.head, .1).normalize(); tourne(_caA); if (c.k === 'blotti' && k !== 'fox') { e.st = 'rest'; q.f = 1; caCote(e, o, q, t, .7); q.h = .25; } else { pose('idle'); caCote(e, o, q, t, 1); /* le toilettage : de petits coups de museau, puis une pause */ const u = Math.sin(t * .9) > -.3; q.h = u ? .12 + .07 * Math.sin(t * 9) : -.05; if (!u) q.y *= .3; } } }
  else if (c.k === 'appelle') { c.ph = 1; pose('idle'); tourne(c.o.p); const u = rnBosse(t, .3, .7, 1.5, 2); q.h = -.1 - .55 * u; q.y = 0; if (!c.cri && t > .7) { c.cri = 1; this.noterVu(c.k, e); if (k === 'sheep') Sons.bruit('lamb', e.p); if (k === 'deer') Sons.bruit('grunt', e.p); } if (!c.rep && t > 2.6) { c.rep = 1; const o = c.o; if (caLibre(k, o) && !o.cra && !c.sec) caLance(k, o, 'appelle', { o: e, sec: 1, d: 3.6, rep: 1 }); } }
  else if (c.k === 'defi') { c.ph = 1; pose('idle'); if (lzDefi(k, e, c, dt, (p, vv) => { e.st = 'walk'; e.stall = 0; Animal.marcherVers(e, p, vv, dt, ok); e.done = false; }, tourne)) { caFin(e); return false; } }
  else if (c.k === 'ecoute') { c.ph = 1; pose('idle'); if (e.ecouterLaQuestion(c, q, tourne)) { caFin(e); return false; } }
  else if (c.k === 'mefie') { c.ph = 1; pose('idle'); if (lmMefieQ(k, e, c, dt, q, (p, vv) => { e.st = 'walk'; e.stall = 0; Animal.marcherVers(e, p, vv, dt, ok); e.done = false; }, tourne)) { caFin(e); return false; } }
  else if (c.k === 'place') { if (c.ph) pose('idle'); if (vidPlaceQ(k, e, c, dt, q, va, tourne)) { caFin(e); return false; } }
  else if (c.k === 'debout') { if (!va(c.p, .012)) { q.h = -.1; return true; } if (!e.cra) return false; pose('idle'); e.mesurerLaBranche(c, dt, q, tourne); }
  else if (c.k === 'compagnon') { if (amiQ(k, e, c, dt, q, va, tourne, pose, K) === false) return false; }
  else if (c.k === 'cede') { tourne(c.o.p); if (t < 1.6 && !c.ph) { pose('idle'); q.h = -.4; q.y = 0; return true; } if (!va(c.p, .012, K.v * 1.1)) { q.h = .25; q.y = .5 * c.s; return true; } if (!e.cra) return false; pose('idle'); q.h = .1; }
  else if (c.k === 'natal') { if (!va(c.p, .012, K.v)) { q.h = -.1; return true; } if (!e.cra) return false; if (t < 5) { pose('graze'); q.h = 1.4; q.y = .35 * Math.sin(t * 1.6); } else { pose('idle'); q.h = -.15; q.y = .2 * Math.sin(t * .4); if (!c.na) { c.na = 1; PLB.noter('natal', e.p, 300); if (e.me) ME.noter('🌱', `${e.me.n} est revenu${meE(e.me)} là où ${e.me.s === 'f' ? 'elle' : 'il'} est né${meE(e.me)}.`, e.me); } } }
  else if (c.k === 'loup') { if (JEU.pointEn(k, e, c, dt, q, ok, tourne, pose, K) === false) return false; }
  else if (c.k === 'soiree') { if (!va(c.p, .012, K.v * .8)) { q.h = 0; return true; } if (!e.cra) return false; pose('idle'); _caA.copy(sunDir).multiplyScalar(e.p.dot(sunDir) > -.1 ? 1 : -1).addScaledVector(e.p, .3).normalize(); tourne(_caA); q.h = -.28 - .05 * Math.sin(t * .6 + 1); q.y = Math.sin(t * .5) > .93 && c.av ? .5 : .08 * Math.sin(t * .37); if (t > 2.5) GXC.noterVu('gxsoir', e.p); }
  else if (c.k === 'borne') { if (c.ph) pose('idle'); if (triBorneQ(k, e, c, dt, q, va, tourne)) { if (e.cra === c) { caFin(e); return false; } return true; } }
  else if (c.k === 'attend') { c.ph = 1; pose('idle'); if (vgAttend(k, e, c.vx, c, q, dt)) { caFin(e); return false; } }
  else if (c.k === 'frotte') { if (toFrotte(k, e, c, dt, t, q, va, tourne) === false) return false; if (c.ph) this.noterVu('frotte', e); }
  else if (c.k === 'oubli') { if (!c.ph) { e.st = 'walk'; if (Animal.marcherVers(e, c.p, K.v, dt, ok) || t > 3.2) { c.ph = 1; c.t = 0; this.noterVu(c.k, e); } return true; } pose('idle'); q.h = -.2; q.y = t < 1.5 ? 0 : t < 3 ? .9 * c.s : t < 4.5 ? -.9 * c.s : .1; }
  else if (c.k === 'ecart') { if (!va(c.p, .016)) return true; if (!e.cra) return false; /* dos aux autres */ _caA.copy(e.p).multiplyScalar(2).sub(c.m).normalize(); tourne(_caA); if (t > c.d * .35 && k !== 'fox') { e.st = 'rest'; q.f = 1; q.h = 0; } else { pose('graze'); q.h = k === 'fox' || k === 'wolf' ? 0 : 1.45 + .05 * Math.sin(t * 6); } q.y = .15 * Math.sin(t * .5); }
  if (e.cra === c && c.t > c.d && (c.ph || c.t > 16)) { caFin(e); return false; } return true; }

  noterVu(k, e) { if (e.cra && e.cra.dit) return; if (e.cra) e.cra.dit = 1; if (e.p.dot(CZ.vc) < .95) return; const s = { approche: 'carcurieux', ami: 'caramis', blotti: 'caramis', gambade: 'carjoue', coin: 'carcoin', ecart: 'carseul', frotte: 'toufrotte' }[k]; if (s && !(this.vus[s] > this.t - 90)) { this.vus[s] = this.t; CZ.evenement(s, e.p); Carnet.remarquer(s, e.p); } }

  /* au repos, chaque caractère a sa façon de se tenir : elle s'ajoute à la pose, elle ne la remplace pas */
  pointEn(e, r, q) { const n = caNom(e); if (!n || !this.on || r.a > .12 || (q.f || 0) > .5 || q.g || e.vp.dot(CZ.vc) < .9) return q; const t = this.t + (r.cp ?? (r.cp = Math.random() * 40)), o = Object.assign({}, q), broute = (q.h || 0) > .7;
  if (n === 'prudent') { const u = t % 7; if (u < 2.4) { o.h = -.35; o.y = (u < 1.2 ? 1 : -1) * .95; } } else if (n === 'curieux') { if (!broute) { if ((r.ct = (r.ct || 0) - czImDt) <= 0) { r.ct = rnd(2, 4); r.co = Sphere.plusProche([...rabbits, ...CZ.walkers, ...Z2.flock, ...Z2.hogs].filter(x => x !== e), e.p, .16, x => x.moving); } if (r.co) { caCote(e, r.co, o, t, 1); o.h = -.12; } } }
  else if (n === 'gourmand') { if (broute) o.h = q.h + .08 * Math.sin(t * 8); } else if (n === 'reveur' || n === 'patient') { if (!broute) { o.h = -.2; o.y = .15 * Math.sin(t * .25); } } else if (n === 'joueur') { if (!broute && t % 9 < 1.3) { o.h = -.2 + .35 * Math.sin(t * 10); o.y = .4 * Math.sin(t * 7); } }
  else if (n === 'distrait') { if (t % 11 < 3) { o.h = -.1; o.y = .8 * Math.sin(Math.floor(t / 11) * 5); } } else if (n === 'tetu') { if (!broute) o.y = 0; } else if (n === 'bavard') { if (!broute && t % 13 < 1) o.h = -.5; } else if (n === 'frileux') { if (!broute && (ECO.si === 3 || Planete.pleut(e.p))) { o.h = .55; r.ps = r.ps || 0; if (e.vp.dot(CZ.vc) > .97) _roul += .02 * Math.sin(t * 34); } }
  return o; }
}
const CAR = new Caracteres();
const _caA = new V3(), _caB = new V3(), _caC = new V3();
const CAN = ['curieux', 'prudent', 'gourmand', 'reveur', 'tetu', 'joueur', 'calme', 'matinal', 'frileux', 'bavard', 'patient', 'distrait', 'solitaire', 'tendre'];
/* ce que chaque caractère a envie de faire, du plus fréquent au plus rare */
const CAE = { curieux: ['approche', 'approche', 'ami'], prudent: ['guette', 'guette', 'ami'], gourmand: ['touffe', 'touffe', 'ami', 'frotte'], reveur: ['contemple', 'contemple', 'ecart'], tetu: ['plante', 'plante', 'ami', 'frotte'], joueur: ['gambade', 'gambade', 'invite'], calme: ['repos', 'ami', 'frotte'], matinal: ['coin', 'contemple', 'ami', 'frotte'], frileux: ['blotti', 'blotti', 'repos'], bavard: ['appelle', 'appelle', 'ami'], patient: ['repos', 'contemple', 'ami'], distrait: ['oubli', 'oubli', 'approche'], solitaire: ['ecart', 'ecart', 'coin', 'frotte'], tendre: ['ami', 'ami', 'blotti'] };
const CAD_ = { loup: 18, natal: 15, cede: 5, compagnon: 24, soiree: 17, debout: 11, approche: 13, guette: 7, touffe: 15, contemple: 13, plante: 11, gambade: 6, invite: 9, repos: 18, coin: 16, blotti: 17, appelle: 6, oubli: 8, ecart: 20, ami: 13, frotte: 9 };
const CAK = { sheep: { v: .011, d: .056, ok: () => Planete.convientALaCourse }, deer: { v: .013, d: .05, ok: e => e.ok || Planete.convientAuxCerfs }, fox: { v: .015, d: .034, ok: () => Planete.convientAuxCerfs }, wolf: { v: .013, d: .042, ok: () => Planete.convientALaCourse } };
const CADIT = { loup: 'joue au loup', natal: 'est revenu là où tout a commencé', cede: 'laisse passer. La dernière fois a suffi', compagnon: 'a retrouvé quelqu’un d’une autre espèce', soiree: 'regarde le soir, à côté de quelqu’un', debout: 'atteint une branche, debout sur ses pattes arrière', approche: 'va voir ça de plus près', guette: 'vérifie, une fois encore', touffe: 'a trouvé la meilleure touffe', contemple: 'regarde au loin, longtemps', plante: 'a décidé de ne pas bouger', gambade: 'gambade pour rien', invite: 'invite son ami à jouer', repos: 'prend son temps', coin: 'est dans son coin préféré', blotti: 'se blottit contre son ami', appelle: 'appelle, et attend la réponse', oubli: 'a oublié où aller', ecart: 'préfère sa propre compagnie', ami: 'est avec son ami', frotte: 'a trouvé où se gratter' };
const caNom = e => e && e.me ? CAN[e.me.c] || null : null;
const caGroupe = (k, e) => k === 'sheep' ? Z2.flock.filter(s => s.hd === e.hd && !s.lamb) : k === 'deer' ? CZ.walkers.filter(x => x.kind === 'deer' && x.hc === e.hc && !x.fa) : k === 'wolf' ? Z2.wolves.filter(w => !w.pup) : k === 'fox' ? Z2.foxes.filter(f => !f.kit) : typeof CXK === 'object' && CXK[k] ? CXK[k].L() : [];
/* l'amitié se choisit une fois, et se garde : elle vit dans la mémoire de la planète */
function caAmi(k, e) { const i = e.me; if (!i) return null; const lm = LZN.moitie(k, e); if (lm) return lm; const G = caGroupe(k, e).filter(x => x !== e && x.me); let a = i.am && G.find(x => i.am.includes(x.me.id)); if (!a) { if (i.am && i.am.length > 1) return null; a = Sphere.plusProche(G.filter(x => !(x.me.am && x.me.am.length)), e.p, 1, () => true) || Sphere.plusProche(G.filter(x => !(x.me.am && x.me.am.length > 1)), e.p, 1, () => true); if (!a) return null; (i.am = i.am || []).push(a.me.id); (a.me.am = a.me.am || []).push(i.id); ME.sale = 1; } return a; }
/* le coin préféré : un arbre, un rocher, toujours le même */
function caCoin(k, e) { const i = e.me; if (!i) return null; const ok = CAK[k].ok(e); { const h = TRS.coin(k, i, ok, e); if (h) { PLB.noter('trscoin', e.p, 300); return h; } } if (i.coi) { const q = tlV(i.coi); if (ok(q) && Sphere.distance(q, e.p) < .32) return q; } const t = Sphere.plusProche([...trees.filter(t => t.amt > 1.2 && !t.dead), ...rocks.filter(r => !r.dead)], e.p, .2, x => Sphere.distance(x.p, e.p) > .03); const q = t ? Sphere.decaler(t.p, .05, rnd(0, TAU), new V3()) : Sphere.autourDe(e.p, .1, ok, 12); if (!q || !ok(q)) return null; i.coi = tl3(q); ME.sale = 1; return q; }
/* ce qui intrigue : une autre espèce, une fleur, un visiteur */
function caIntrigue(k, e) { const L = []; const a = (M, n) => { for (const x of M) if (x !== e && x.p && x.p.dot(e.p) > Math.cos(.2) && x.p.dot(e.p) < Math.cos(.045)) L.push([x, n]); }; if (k !== 'sheep') a(Z2.flock, 'sheep'); if (k !== 'deer') a(CZ.walkers.filter(x => x.kind === 'deer'), 'deer'); a(Z2.hogs, 'hog'); a(Z2.frogs, 'frog'); a(rabbits.filter(r => r.alive && !r.held), 'rabbit'); if (k !== 'fox') a(Z2.ducks.map(d => d.mom), 'duck'); if (!L.length) { const g = Sphere.plusProche(grass.filter(g => g.bloom > 0 || g.amount > .5), e.p, .12, g => Sphere.distance(g.p, e.p) > .03); return g ? { p: g.p } : null; } return pick(L)[0]; }
const caLibre = (k, e) => !(e.al > 0) && !(e.run > 0) && !e.adieu && !e.duel && !e.z3 && !e.broute && !e.et && !e.ot && !e.rnj && !e.lamb && !e.fa && !(e.rg && e.rg.rn) && (k === 'wolf' ? Z2.pack && Z2.pack.st === 'rest' : k === 'fox' ? ['walk', 'sit'].includes(e.st) : !Horloge.faitNuit(e.p) && ['graze', 'idle', 'walk', 'look'].includes(e.st)) && !WX.entrer(e.p, 'blizzard');
/* une envie commence */
function caLance(k, e, quoi, o) { const K = CAK[k], ok = K.ok(e), c = { k: quoi, b: k, t: 0, ph: 0, d: CAD_[quoi] * rnd(.85, 1.15), o: null, p: null, s: Math.random() < .5 ? -1 : 1, q: {}, ...o };
  if (['ami', 'blotti', 'invite', 'appelle'].includes(quoi) && !c.o) { c.o = caAmi(k, e); if (!c.o || Sphere.distance(c.o.p, e.p) > .3 || !caLibre(k, c.o)) return null; }
  if (quoi === 'approche' && !c.o) { c.o = caIntrigue(k, e); if (!c.o) return null; }
  if (quoi === 'touffe') { const g = Sphere.plusProche(grass.filter(g => g.amount > .35), e.p, .14, g => ok(g.p) && Sphere.distance(g.p, e.p) > .025); if (!g || k === 'fox' || k === 'wolf') return null; c.p = g.p.clone(); c.g = g; }
  if (quoi === 'frotte') { c.o2 = e.sAppuyerALArbre(); if (!c.o2) return null; }
  if (quoi === 'ami' && !c.sec) c.v = pick(['cote', 'beche', 'beche', 'museau', 'museau']);
  if (quoi === 'coin') { c.p = caCoin(k, e); if (!c.p) return null; }
  if (quoi === 'ecart') { const G = caGroupe(k, e), m = new V3(); for (const x of G) m.add(x.p); if (G.length < 2 || m.lengthSq() < 1e-6) return null; m.normalize(); c.m = m; c.p = Sphere.autourDe(e.p, .12, q => ok(q) && Sphere.distance(q, m) > .1 && G.every(x => x === e || Sphere.distance(x.p, q) > .075), 30); if (!c.p) return null; }
  if (quoi === 'gambade') { c.c = e.p.clone(); c.a = rnd(0, TAU); }
  if (quoi === 'oubli') { c.p = Sphere.autourDe(e.p, .09, ok, 15); if (!c.p) return null; }
  if (quoi === 'guette') { const x = caIntrigue(k, e); c.p = Sphere.autourDe(e.p, .04, q => ok(q) && (!x || Sphere.distance(q, x.p) > Sphere.distance(e.p, x.p) + .015), 15); }
  e.cra = c; e.tg = null; e.goal = null; CAR.n[quoi] = (CAR.n[quoi] || 0) + 1; return c; }
function caFin(e) { const c = e.cra; if (!c) return; e.cra = null; if (c.o && c.o.cra && c.o.cra.o === e && c.o.cra.sec) caFin(c.o); e.tg = e.goal = null; e.done = false; e.moving = 0; if (c.b === 'fox') { e.st = 'sit'; e.t = rnd(2, 4); } else if (c.b !== 'wolf') { e.st = 'graze'; e.t = rnd(3, 6); } e.crv = rnd(28, 60) * (CF7.fol && CF7.fol.p === e.p ? .35 : 1); }
 
const caPose = (q, u) => { const o = Object.assign({}, q); for (const x in u) if (u[x] !== undefined) o[x] = u[x]; return o; };
/* tourner la tête vers son voisin */
function caCote(e, o, q, t, k) { const p = e.vp || e.p; _caA.copy(o.vp || o.p).addScaledVector(p, -(o.vp || o.p).dot(p)); if (_caA.lengthSq() < 1e-10) return; _caA.normalize(); _caB.crossVectors(p, e.head).normalize(); q.y = clamp(Math.atan2(_caA.dot(_caB), _caA.dot(e.head)) / 1.1, -1.2, 1.2) * k; }
 
 
CAR.brancher();
/* dans la fiche : son caractère, son ami */
function caFiche(i) { const a = i.am && ME.m.A.find(x => i.am.includes(x.id) && x.mo === undefined); return mnFiche(i) + lzFiche(i) + (a ? ` Inséparable ${/^[AEIOUYÉÈÊHaeiouyéè]/.test(a.n) ? 'd’' : 'de '}${a.n}.` : ''); }
