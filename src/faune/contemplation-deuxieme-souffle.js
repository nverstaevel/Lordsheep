/* ================= Contemplation, deuxième souffle : plus d'animaux, plus de vie ================= */
class Renard extends Animal {
  /* le renard flaire les marcassins ; la laie n'est jamais loin */
  jouerAuRuisseau() { if (!Z3.kids.length || Math.random() > .07) return null; const k = Sphere.plusProche(Z3.kids, this.p, .6, () => true); if (!k || !Planete.convientAuxCerfs(k.p)) return null; return Sphere.decaler(k.p, .02, rnd(0, TAU), new V3()); }

  apprendreLeBond(dt) {
  if (!this.mom) return false; const m = this.mom; if (this.sc >= 1.32 || m.dead || this.leave || !Z2.foxes.includes(m)) { if (this.sc >= 1.32) { PF.noter('grandit', this.p); if (!m.dead && !this.leave && Z2.foxes.includes(m) && GRD.partir(this, m, 'fox')) return true; } this.mom = null; if (['roule', 'pounce'].includes(this.st)) { this.st = 'sit'; this.t = 2; this.jump = this.mouse = 0; } return false; }
  this.en = Math.max(this.en ?? .6, .5); this.t -= dt; const d = Sphere.distance(this.p, m.p);
  if (this.st === 'roule') { this.moving = 0; if ((this.ro += dt / 1.15) >= 1) { this.st = 'sit'; this.t = rnd(2.2, 4); } return true; }
  if (this.st === 'pounce') { this.jump += dt / .7; if (!Planete.convientAuxCerfs(_zt.copy(this.p).addScaledVector(this.head, .01).normalize())) this.jump = Math.max(this.jump, .98); else Animal.faireAvancer({ p: this.p, h: this.head }, .024, dt); if (this.jump >= 1) { this.jump = 0; this.mouse = 0; pfPoudre(this.p); if (PFC.reussir(this)) { this.st = 'eat'; this.t = 3; PF.noter('kitbond', this.p); } else { this.faireUneCulbute(); PF.noter('kitrate', this.p); } } return true; }
  if (this.st === 'eat') { this.moving = 0; if (this.t <= 0) { this.st = 'sit'; this.t = rnd(4, 9); } return true; }
  if (m.st === 'eat' && m.t > 2 && d < .2) { if (d > .026) { this.st = 'walk'; Animal.marcherVers(this, m.p, .024, dt, Planete.convientAuxCerfs); } else { this.st = 'eat'; this.t = Math.max(1, m.t - .5); pfTour(this, m.p, 1); } return true; }
  if (d > (m.moving ? .055 : .06)) { this.st = 'walk'; this.moving = 1; if (Animal.marcherVers(this, m.p, d > .12 ? .036 : .022, dt, Planete.convientAuxCerfs) || this.done) this.done = false; return true; }
  /* le jour, la mère dort : le petit s'endort contre elle, puis s'ennuie */
  if (m.st === 'sleep') { this.pj = (this.pj ?? rnd(3, 8)) - dt; if (this.pj > 14) { this.st = 'sleep'; this.moving = 0; return true; } if (this.pj <= 0) this.pj = rnd(24, 34); if (this.st === 'sleep') { this.st = 'sit'; this.t = 1.5; } }
  if (!['sit', 'walk'].includes(this.st)) this.st = 'sit'; if (this.st === 'walk') { this.st = 'sit'; this.t = rnd(1, 2.4); }
  this.moving = 0; if (this.t > .8) { pfTour(this, m.p, dt, 2); return true; }
  if (this.t <= 0) { const q = Sphere.autourDe(this.p, .03, Planete.convientAuxCerfs, 8); if (q) Animal.orienter(this, q, 1); this.st = 'pounce'; this.jump = 0; this.mouse = 1; if (m.st === 'sit') pfTour(m, this.p, 1); }
  return true; }

  ecouterSousLaNeige() { return this.pl || 0; }

  inclinaisonDuPlongeon() { const u = this.ecouterSousLaNeige(); return u < .16 ? -.8 + 2.35 * Math.pow(u / .16, 1.6) : u < .74 ? 1.55 + .07 * Math.sin(u * 60) : 1.55 * (1 - Math.min(1, (u - .74) / .1)); }

  hauteurDuPlongeon() { const u = this.ecouterSousLaNeige(); return u < .16 ? Math.sin(Math.PI * u / .16 * .85) * .42 : u < .74 ? .035 : .035 * (1 - Math.min(1, (u - .74) / .1)); }

  /* où aller ? souvent, là où est l'autre */
  allerJouer() { const o = LZN.moitie('fox', this); if (!o || Math.random() > .45) return null; const d = Sphere.distance(o.p, this.p); return d > .09 && d < .7 ? Sphere.autourDe(o.p, .05, Planete.convientAuxCerfs, 12) : null; }

  /* le jour, les renards dorment à deux */
  dormirAuTerrier(dt) { if (this.st === 'sleep' || this.jump > 0) return false; const o = LZN.moitie('fox', this); if (!o || o.leave || this.leave || this.me.id < o.me.id && o.st !== 'sleep' || o.st !== 'sleep') return false; const d = Sphere.distance(o.p, this.p); if (d > .5 || d < .042 || (this.lz_d = (this.lz_d || 0) + dt) > 50) { if (d < .05) { Animal.orienter(this, o.p, 1); LZN.noterVu('lzdort', this); } this.lz_d = 0; this.st = 'sleep'; this.moving = 0; return true; } this.st = 'walk'; if (Animal.marcherVers(this, o.p, .015, dt, Planete.convientAuxCerfs) || this.done) { this.done = false; this.lz_d += dt * 6; } return true; }

  /* le renard qui mulote : il écoute, la tête penchée, puis bondit très haut et plonge le museau (même sous la neige) */
  muloter(dt) {
  const v = this.vole; if (!v || v.st === 'hide') { this.st = 'sit'; this.t = rnd(1, 2); this.vole = null; this.cd = rnd(15, 25); return; }
  if (this.st === 'stalk') { if (Animal.marcherVers(this, v.p, .007, dt, Planete.convientAuxCerfs) || this.p.dot(v.p) > Math.cos(.016) || this.done) { this.done = false; this.st = 'listen'; this.t = rnd(2, 3.5); this.moving = 0; Carnet.remarquer('mouse', this.p); } else this.moving = 1; return; }
  this.moving = 0; Animal.orienter(this, v.p, .3);
  if ((this.t -= dt) <= 0) { this.st = 'pounce'; this.jump = 0; this.cd = rnd(30, 50); this.vole = null; this.mouse = 1;
    if (Math.random() < (v.sub ? .5 : .4)) { v.finirSaVie(); this.meal = 1; this.en = Math.min(1, (this.en ?? .5) + VIE.souris), CZ.evenement('foxmouse', this.p); } else { if (!v.sub) v.st = 'flee'; CZ.evenement('foxmiss', this.p); } }
}
}
class Ours extends Animal {
  trouverDuMiel() {
  if (this.hive) return zaRaid(this);
  if (!isCozy() || ECO.si > 1 || Horloge.faitNuit(this.p) || CZ.C.rain || Math.random() > .55 || !this.tree) return;
  this.honey = 1; for (let n = 0; n < 7; n++) Z2.bees.push({ a: this.p.clone(), q: Sphere.decaler(this.tree.p, rnd(.002, .01), rnd(0, TAU), new V3()), h: Sphere.capAuHasard(this.p), ph: rnd(0, 9), w: rnd(2.4, 3.6) * (Math.random() < .5 ? 1 : -1), t: 0, life: rnd(11, 15), k: 0, hop: 99, angry: this });
  Sons.bruit('buzz', this.p); CZ.evenement('honey', this.p); Carnet.remarquer('honey', this.p);
}

  allerPecher(nx, p, sp, dt) { if (this.p.distanceTo(p) < .013) { this.wn = null; return true; }
  /* on garde l'étape en cours : au départ, la case praticable la plus proche, puis de case en case */
  if (this.wn !== nx || this.p.distanceTo(ruV(this.wv, _ec)) > .12) { let bu = -1, bd = 9; for (let v = 0; v < NU; v++) if (nx[v] >= 0) { const e = this.p.distanceTo(ruV(v, _eb)); if (e < bd) { bd = e; bu = v; } } if (bu < 0) return true; this.wn = nx; this.wv = nx[bu]; }
  while (nx[this.wv] !== this.wv && this.p.distanceTo(ruV(this.wv, _ec)) < .012) this.wv = nx[this.wv]; if (nx[this.wv] === this.wv && this.p.distanceTo(ruV(this.wv, _ec)) < .03) _ec.copy(p);
  _ea.copy(_ec).addScaledVector(this.p, -this.p.dot(_ec)); if (_ea.lengthSq() < 1e-12) return true; _ea.normalize(); this.head.lerp(_ea, Math.min(1, dt * 3)).addScaledVector(this.p, -this.p.dot(this.head)).normalize(); this.p.addScaledVector(_ea, sp * dt).normalize(); this.moving = 1; return false; }

  attraperUnSaumon(x) { x.held = this; this.ea.f = x; this.eatT = 6; EA.got++; EA.gotN = (EA.gotN || 0) + 1; LN.ours(this); CZ.evenement('oursaumon', this.p); Carnet.remarquer('oursaumon', this.p); }

  pecher(dt) { const S = EA.spot; if (!S) return false; this.eac = (this.eac || 0) - dt; const bok = q => Planete.altitude(q) > -.012 && !Planete.estPolaire(q) && !Planete.estDesert(q) && !Planete.estTropRaide(q);
  if (!this.ea) { if (this.eac > 0 || !['walk', 'sniff', 'stand'].includes(this.st) || this.hive || !eaMonte()) return false; this.ea = { t: 0 }; this.st = 'toFall'; this.tg = S.p.clone(); }
  const E = this.ea; E.t += dt; if (this.st === 'toFall') { if (this.allerPecher(EA.nx, S.p, .0135, dt) || E.t > 70 && this.p.distanceTo(S.p) < .04) { this.st = 'fish'; E.t = 0; this.swipe = 0; } else if (E.t > 150) { this.st = 'retour'; E.t = 0; this.eac = 60; } return true; } if (this.st === 'retour') { if (this.allerPecher(EA.hx, this.hc, .009, dt) || E.t > 160) { this.ea = null; this.st = 'walk'; this.tg = null; } return true; }
  this.moving = 0; this.swipe = Math.max(0, (this.swipe || 0) - dt); _ea.copy(EA.foot.p).addScaledVector(this.p, -this.p.dot(EA.foot.p)); if (S.p.distanceTo(EA.foot.p) < .008) _ea.copy(S.o.p).addScaledVector(this.p, -this.p.dot(S.o.p)); if (_ea.lengthSq() > 1e-10) this.head.lerp(_ea.normalize(), Math.min(1, dt * 2)).addScaledVector(this.p, -this.p.dot(this.head)).normalize();
  if (E.f) { this.eatT -= dt; if (this.eatT <= 0) { OT.rester(this.p); E.f.dead = 1; E.f = null; E.k = (E.k || 0) + 1; const t = Sphere.plusProche(trees, this.p, .3, t => !t.dead && t.amt >= .5) || null; if (t) { t.amt = Math.min(3, t.amt + .3); t.wet = Math.max(t.wet || 0, 60); burst(0, t.p, ['#9be07a', '#ffe9a0'], 5, .3, 1.2, 1.2, .035, -.2); CZ.evenement('foretnourrie', t.p); } else { const f = MT.S.slice().sort((x, y) => x.p.distanceTo(this.p) - y.p.distanceTo(this.p))[0]; if (f) { f.s = Math.min(1.45, f.s + .1); CZ.evenement('foretnourrie', f.p); } } } }
  if (!E.f && (E.k >= 3 || E.t > 12 && !eaMonte() || E.t > 200)) { this.st = 'retour'; E.t = 0; this.eac = 45; } return true; }

  raconterSaPeche() { return this.st === 'retour' ? 'L’ours rentre, le ventre plein' : this.ea.f ? 'L’ours savoure un saumon' : this.st === 'toFall' ? 'L’ours sait que les saumons remontent' : EA.F ? 'L’ours attend au pied de la cascade' : 'L’ours guette les saumons'; }

  copierSaMere(dt) { const m = this.mere; if (!m) return false; this.t -= dt; this.sc = Math.min(TAILLE.bear * .8, this.sc + TAILLE.bear * dt * .0014); this.chase = 0; const d = Sphere.distance(this.p, m.p), ok = q => Planete.altitude(q) > -.012 && !Planete.estPolaire(q);
  if (this.an !== ECO.year && ECO.si === 0 && ECO.f > .04) { if (this.p.dot(CZ.vc) < .72) { this.fini = 1; return true; } if (m.st !== 'sleep' && !Horloge.faitNuit(this.p) && this.st !== 'roule') { this.im = null; this.swipe = this.eatT = 0; GRD.partir(this, m, 'bear'); return true; } }
  if (this.st === 'roule') { this.moving = 0; if ((this.ro += dt / 1.5) >= 1) { this.st = 'walk'; this.im = null; this.t = rnd(1.5, 3); } return true; }
  const va = (p, v, r) => { if (Sphere.distance(this.p, p) < r) { this.moving = 0; return true; } this.st = 'walk'; if (Animal.marcherVers(this, p, v, dt, ok) || this.done) this.done = false; return false; };
  if (d > .2) { this.im = null; va(m.p, m.moving ? .024 : .018, .05); return true; }
  if (m.st === 'sleep') { if (this.st === 'sleep' || va(m.p, .012, .044)) { this.st = 'sleep'; this.moving = 0; } return true; } if (this.st === 'sleep') { this.st = 'walk'; this.t = 1; }
  if (this.im && this.im !== m.st) { this.im = null; this.st = 'walk'; this.t = rnd(.3, 1); this.swipe = 0; this.eatT = 0; }
  if (['scratch', 'fish', 'sniff', 'stand'].includes(m.st)) {
    if (!this.im) { if (this.t > 0) { this.moving = 0; return true; } if (!this.but || this.bs !== m.st) { this.bs = m.st; const t = m.st === 'scratch' && m.tree; this.but = t ? Sphere.decaler(t.p, .011, Math.atan2(1, 1) + rnd(0, TAU), new V3()) : m.p.clone().addScaledVector(_va.crossVectors(m.p, m.head), .042).normalize(); if (!ok(this.but)) this.but = m.p.clone().addScaledVector(_va, -.042).normalize(); if (!ok(this.but)) this.but = this.p.clone(); this.bt = 9; }
      if (va(this.but, .013, .008) || (this.bt -= dt) <= 0) { this.im = m.st; this.st = m.st; this.moving = 0; this.t = rnd(1.8, 3.4); this.but = null; PF.noter('imite', this.p); if (m.st === 'fish') this.head.copy(m.head).addScaledVector(this.p, -this.p.dot(m.head)).normalize(); } return true; }
    this.moving = 0; this.st = m.st; this.swipe = Math.max(0, (this.swipe || 0) - dt); if (m.st === 'scratch' && m.tree) pfTour(this, m.tree.p, dt); if (m.st === 'fish') this.eatT = m.eatT > 0 ? m.eatT : 0;
    if (this.t <= 0) { this.t = rnd(2.4, 4.5); if (m.st === 'fish' && !(this.eatT > 0)) this.swipe = .6; if (m.st !== 'sniff' && !(this.eatT > 0) && !PFC.reussir(this)) { this.faireUneCulbute(); pfPoudre(this.p); PF.noter('oursculb', this.p); if (m.st === 'fish') { spawnPart(2, this.p.clone().addScaledVector(this.head, .02).normalize().multiplyScalar(R + .02), this.p, 0, 0, 1, .12, '#fff'); Sons.bruit('plip', this.p); } } }
    return true; }
  this.im = null; this.but = null; _vb.copy(m.p).addScaledVector(m.head, -.05).normalize(); if (d > (m.moving ? .058 : .05)) { va(m.moving && ok(_vb) ? _vb : m.p, d > .1 ? .02 : .0095, .02); if (!this.moving) this.moving = d > .06 ? 1 : 0; this.t = Math.max(this.t, 1); return true; }
  this.moving = 0; this.st = 'walk'; if (this.t <= -4 && Math.random() < dt * .4) { this.faireUneCulbute(); this.t = 3; } return true; }

  quitterSaMere(dt) { const g = this.gr_g, m = g.m; g.t += dt; g.tot += dt; if (m.dead || g.k === 'fox' && !Z2.foxes.includes(m) || g.tot > 120) { grFinDepart(this); return false; } if (grPart(this)) { grLache(this); return false; } const V = s => { g.ph = s; g.t = 0; }, marche = (q, v) => { this.st = 'walk'; const r = Animal.marcherVers(this, q, v, dt, grOk); const f = r || this.done; this.done = false; return f; }, pas = g.k === 'bear' ? .012 : .016;
  if (g.ph === 'museau') { if (Sphere.distance(this.p, m.p) > (g.k === 'bear' ? .06 : .034) && g.t < 14 && !g.pr) { marche(m.p, pas); return true; } if (!g.pr) { g.pr = 1; g.t = 0; } this.moving = 0; this.st = g.k === 'fox' ? 'sit' : 'walk'; if (this.t !== undefined) this.t = 2; pfTour(this, m.p, dt, 3); RGA.poserEn(this.p, 1, this, 2); grPose(this, g.k, { h: .1 + .08 * Math.sin(g.t * 2.2), y: .15 * Math.sin(g.t * 1.4) }); if (g.t > 4) { grLache(this); g.q = null; for (let i = 0; i < 40 && !g.q; i++) { const q = Sphere.autourDe(this.p, .5, grOk, 6); if (q && Sphere.distance(q, m.p) > .3) { let ok = 1; for (let j = 1; j < 9 && ok; j++) if (!grOk(_gr2.copy(this.p).lerp(q, j / 9).normalize())) ok = 0; if (ok || i > 30) g.q = q; } } if (!g.q) { grFinDepart(this); return false; } V('part'); } return true; }
  if (g.ph === 'part') { const f = marche(g.q, pas * .8); if (Sphere.distance(this.p, m.p) > .15 || f || g.t > 16) { V('regarde'); GRD.noter('departregard', this.p); } return true; }
  if (g.ph === 'regarde') { this.moving = 0; this.st = g.k === 'fox' ? 'sit' : 'walk'; if (this.t !== undefined) this.t = 2; pfTour(this, m.p, dt, 2.4); RGA.poserEn(this.p, 1, this, 2); grPose(this, g.k, { h: -.2, y: .08 * Math.sin(g.t) }); if (g.t > 4.2) { grLache(this); V('loin'); } return true; }
  let f = marche(g.q, pas); if (f && Sphere.distance(this.p, m.p) < .28 && (g.nq = (g.nq || 0) + 1) < 8) { const q = Sphere.autourDe(this.p, .3, q => grOk(q) && Sphere.distance(q, m.p) > Sphere.distance(this.p, m.p) + .06, 30); if (q) { g.q = q; f = false; } } if (f || g.t > 45 || this.p.dot(CZ.vc) < .7) { if (this.p.dot(CZ.vc) < .8 || f) { GRD.noter('departloin', this.p); grFinDepart(this); return false; } if (g.t > 45) { grFinDepart(this); return false; } } return true; }
}
class Grenouille extends Animal {
  dormirDansLaVase(rdt, now) { const h = this.hop >= 0, k = h ? Math.min(1, this.hop) : 0; if (h) this.la = .26; else this.la = Math.max(0, (this.la || 0) - rdt); let y = uaSol(this.p), sy = 1 + .05 * Math.sin(now * 5 + this.t), pi = 0; if (h) { const d = this.p0.distanceTo(this.p1) * R, a = this.bug ? .24 : clamp(.06 + .3 * d, .08, .24); y = Math.max(y, uaSol(this.p0) + (uaSol(this.p1) - uaSol(this.p0)) * k) + a * 4 * k * (1 - k); pi = k < .5 ? -.6 * (1 - k * 1.6) : -.12 + .5 * (k - .5); sy = 1.12 - .1 * k; } else if (this.la > 0) sy = 1 - .26 * Math.sin(Math.PI * this.la / .26); else if (this.t < .24) sy = 1 - .2 * Math.sin(Math.PI * .5 * (1 - Math.max(0, this.t) / .24)); Dessin.repereEn(this.p, Dessin.tourDeFace(this.p, this.head), y, this.sc, pi, 0, 0, sy); }
}
class Cane extends Animal {}
class Caneton extends Animal {}
class Cygne extends Animal {}
class Cygneau extends Animal {}
class Chouette extends Animal {
  volerVersLArbre(t, arc) { this.from = this.tree; this.tree = t; this.st = 'fly'; this.k = 0; this.r0 = this.r ?? owlTop(t); this.arc = arc; this.d0 = Math.max(.004, Sphere.distance(this.p, t.p)); Sons.bruit('flap', this.p); }

  /* angle (lacet) vers l'autre chouette, pour qu'elle tourne la tête en répondant */
  angleDeLaTete() { const m = Z2.owls.find(q => q !== this); if (!m) return 0; _zt.copy(m.p).addScaledVector(this.p, -this.p.dot(m.p)); if (_zt.lengthSq() < 1e-10) return 0; _zt.normalize(); _zb.crossVectors(this.p, this.h); return Math.atan2(_zt.dot(_zb), _zt.dot(this.h)); }
}
var Z2 = { zz: [], flock: [], herds: [], wolves: [], pack: null, bees: [], fog: [], foxes: [], bears: [], frogs: [], ducks: [], dolph: [], bats: [], owls: [], bio: [], glint: [], smoke: [], smT: 0, eagle: null, herons: [], squirrels: [], hogs: [], carcass: [], evN: {} };
const FOX = '#e0782e', BRC = '#7a4f2e', BRD = '#4f3220', FRC = '#5fb84a';
/* un cou, une patte : un tube qui suit des points [y, z] */
const tubYZ = (P, r0, r1, c, x = 0, n = 6) => P.slice(1).map((b, i) => { const a = P[i], dy = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dy, dz), k = P.length - 1, u = i / k, w = (i + 1) / k; return [Forme.cylindre(lerp(r0, r1, w), lerp(r0, r1, u), l * 1.12, n), c, Forme.placeSimple(x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1, 1, 1, Math.atan2(dz, dy))]; });
const oeil3 = (x, y, z, r, iris = '#1a1613') => [1, -1].flatMap(k => [[Forme.sphere(r, 7, 5), iris, Forme.placeSimple(k * x, y, z)], [Forme.sphere(r * .55, 5, 4), '#0c0a09', Forme.placeSimple(k * (x + r * .55), y, z + r * .25)], [Forme.sphere(r * .32, 4, 3), '#ffffff', Forme.placeSimple(k * (x + r * .85), y + r * .5, z + r * .5)]]);
 
const legs4 = (r, h, x, z, c) => [[Forme.cylindre(r, r * .85, h, 5), c, Forme.placeSimple(x, h / 2, z)], [Forme.cylindre(r, r * .85, h, 5), c, Forme.placeSimple(-x, h / 2, z)], [Forme.cylindre(r, r * .85, h, 5), c, Forme.placeSimple(x, h / 2, -z)], [Forme.cylindre(r, r * .85, h, 5), c, Forme.placeSimple(-x, h / 2, -z)]];
const z2FoxGeo = Forme.assembler([[Forme.sphere(.09, 10, 8), FOX, Forme.placeSimple(0, .2, 0, .8, .75, 1.6)], [Forme.sphere(.05, 8, 6), '#ffffff', Forme.placeSimple(0, .19, .09, .8, .8, 1)], [Forme.sphere(.06, 8, 6), FOX, Forme.placeSimple(0, .27, .16, 1, .9, 1.1)],
  [Forme.cone(.035, .09, 6), FOX, Forme.placeSimple(0, .25, .24, 1, 1, 1, Math.PI / 2)], [Forme.sphere(.012, 5, 4), '#111111', Forme.placeSimple(0, .25, .285)], [Forme.cone(.026, .065, 4), FOX, Forme.placeSimple(.036, .34, .15)], [Forme.cone(.026, .065, 4), FOX, Forme.placeSimple(-.036, .34, .15)],
  ...Forme.yeux(.03, .29, .21, .01), ...legs4(.014, .15, .045, .08, '#2b2320'), [Forme.sphere(.06, 8, 6), FOX, Forme.placeSimple(0, .23, -.2, .7, .7, 1.8)], [Forme.sphere(.035, 6, 5), '#ffffff', Forme.placeSimple(0, .24, -.31)]]);
const z2BearGeo = Forme.assembler([[Forme.sphere(.16, 10, 8), BRC, Forme.placeSimple(0, .29, 0, .9, .85, 1.4)], [Forme.sphere(.1, 8, 6), BRC, Forme.placeSimple(0, .37, .2)], [Forme.sphere(.05, 6, 5), '#c9a27a', Forme.placeSimple(0, .34, .29, 1, .8, 1)], [Forme.sphere(.017, 5, 4), '#111111', Forme.placeSimple(0, .36, .33)],
  [Forme.sphere(.032, 6, 5), BRC, Forme.placeSimple(.065, .46, .18)], [Forme.sphere(.032, 6, 5), BRC, Forme.placeSimple(-.065, .46, .18)], ...Forme.yeux(.04, .4, .28, .012), ...legs4(.042, .2, .085, .13, BRD)]);
const z2FrogGeo = Forme.assembler([[Forme.sphere(.04, 10, 7), FRC, Forme.placeSimple(0, .032, -.004, 1.02, .62, 1.2, -.18)], [Forme.sphere(.034, 9, 6), '#d8f0a0', Forme.placeSimple(0, .024, .006, .95, .5, 1.15)], [Forme.sphere(.012, 6, 4), '#3f8a34', Forme.placeSimple(.014, .054, -.016, 1, .35, 1.3)], [Forme.sphere(.011, 6, 4), '#3f8a34', Forme.placeSimple(-.016, .053, -.006, 1.1, .35, 1)], [Forme.sphere(.008, 6, 4), '#3f8a34', Forme.placeSimple(.002, .052, -.034, 1.2, .4, 1)],
  [Forme.sphere(.031, 9, 7), FRC, Forme.placeSimple(0, .046, .032, 1.12, .62, .95)], [Forme.sphere(.029, 9, 5), '#e4f5b4', Forme.placeSimple(0, .038, .035, 1.1, .4, .95)], [Forme.boite(.05, .0025, .008), '#2f6b28', Forme.placeSimple(0, .0445, .0585)], ...[1, -1].flatMap(k => [[Forme.sphere(.0125, 7, 6), FRC, Forme.placeSimple(k * .0195, .063, .031)], [Forme.sphere(.0088, 7, 6), '#f2c93a', Forme.placeSimple(k * .0235, .0655, .0365)], [Forme.sphere(.0055, 6, 5), '#141210', Forme.placeSimple(k * .0265, .066, .0405, 1.2, .8, .8)]]),
  ...[1, -1].flatMap(k => [[Forme.sphere(.021, 8, 6), '#4fa53e', Forme.placeSimple(k * .036, .02, -.02, .62, .72, 1.25, .25, k * .35)], [Forme.sphere(.012, 6, 5), '#4fa53e', Forme.placeSimple(k * .044, .009, -.004, .7, .5, 1.5, 0, k * -.35)], [Forme.sphere(.013, 6, 4), '#7cc85e', Forme.placeSimple(k * .046, .003, -.026, 1.15, .22, 1.3, 0, k * .5)], [Forme.cylindre(.0065, .0055, .03, 6), '#4fa53e', Forme.placeSimple(k * .029, .016, .03, 1, 1, 1, .15, 0, k * -.25)], [Forme.sphere(.0095, 6, 4), '#7cc85e', Forme.placeSimple(k * .034, .003, .038, 1.1, .25, 1)]])]);
const z2DuckGeo = Forme.assembler([[Forme.sphere(.06, 11, 8), '#b9b0a4', Forme.placeSimple(0, .03, -.006, .92, .66, 1.42)], [Forme.sphere(.045, 9, 7), '#6d4128', Forme.placeSimple(0, .04, .044, .95, .82, .9)], [Forme.sphere(.03, 7, 5), '#22201f', Forme.placeSimple(0, .043, -.072, .95, .62, 1.1)], [Forme.sphere(.02, 7, 5), '#f4f2ee', Forme.placeSimple(0, .047, -.094, 1, .45, 1.4, .3)],
  ...[1, -1].flatMap(k => [[Forme.sphere(.045, 9, 6), '#94867a', Forme.placeSimple(k * .042, .047, -.014, .38, .66, 1.42, .1)], [Forme.boite(.004, .009, .028), '#3a62c8', Forme.placeSimple(k * .0565, .041, -.034, 1, 1, 1, .1)], [Forme.cone(.012, .05, 5), '#6a5e54', Forme.placeSimple(k * .026, .063, -.074, .6, 1, 1, -1.75)]]), [Forme.cone(.006, .022, 5), '#22201f', Forme.placeSimple(0, .068, -.086, 1, 1, 1, .5)],
  ...tubYZ([[.05, .05], [.075, .056]], .024, .021, '#2f7d4a'), [Forme.cylindre(.0235, .0245, .007, 9), '#ffffff', Forme.placeSimple(0, .064, .054, 1, 1, 1, .2)], [Forme.sphere(.033, 10, 8), '#2f8a50', Forme.placeSimple(0, .095, .062, .92, .95, 1.08)], [Forme.sphere(.02, 8, 5), '#e8b52a', Forme.placeSimple(0, .087, .097, .95, .34, 1.25, .12)], [Forme.sphere(.014, 7, 5), '#e8b52a', Forme.placeSimple(0, .094, .089, .8, .5, 1)], ...oeil3(.0265, .102, .075, .0062)]);
const z2KidGeo = Forme.assembler([[Forme.sphere(.035, 8, 6), '#ffe060', Forme.placeSimple(0, .02, 0, .9, .7, 1.2)], [Forme.sphere(.022, 6, 5), '#ffe060', Forme.placeSimple(0, .055, .035)], [Forme.boite(.018, .007, .022), PGO, Forme.placeSimple(0, .052, .06)], ...Forme.yeux(.012, .062, .05, .004)]);
const z2SwanGeo = Forme.assembler([[Forme.sphere(.08, 12, 9), '#ffffff', Forme.placeSimple(0, .042, -.004, .92, .62, 1.5)], [Forme.sphere(.055, 9, 7), '#ffffff', Forme.placeSimple(0, .052, .062, .95, .85, .95)], [Forme.sphere(.028, 8, 5), '#f4f7fa', Forme.placeSimple(0, .066, -.115, 1, .6, 1.6, .45)],
  ...[1, -1].flatMap(k => [[Forme.sphere(.062, 10, 7), '#ffffff', Forme.placeSimple(k * .05, .073, -.012, .4, .72, 1.45, .16, k * -.06, k * .12)], [Forme.sphere(.045, 8, 6), '#eef3f8', Forme.placeSimple(k * .047, .086, -.05, .34, .62, 1.55, .3, k * -.12, k * .2)], [Forme.cone(.017, .07, 5), '#e2eaf2', Forme.placeSimple(k * .03, .098, -.108, .6, 1, 1, -1.3)]]),
  ...tubYZ([[.06, .078], [.096, .104], [.135, .106], [.172, .088], [.208, .079], [.236, .088]], .024, .0155, '#ffffff', 0, 8), [Forme.sphere(.0265, 10, 8), '#ffffff', Forme.placeSimple(0, .246, .104, .88, .88, 1.25, .1)], [Forme.sphere(.0135, 7, 5), '#1c1a1c', Forme.placeSimple(0, .247, .131, .95, .8, 1)], [Forme.sphere(.0065, 6, 5), '#1c1a1c', Forme.placeSimple(0, .258, .134)], [Forme.sphere(.012, 8, 5), '#f08a24', Forme.placeSimple(0, .239, .152, .85, .5, 1.75, .18)], ...oeil3(.0195, .252, .117, .0048)]);
const DLC = '#7d93a8';
const z2DolphGeo = Forme.assembler([[Forme.sphere(.12, 12, 8), DLC, Forme.placeSimple(0, 0, 0, .8, .7, 2.4)], [Forme.sphere(.1, 10, 8), '#dfe8ef', Forme.placeSimple(0, -.03, .03, .7, .5, 2)], [Forme.cone(.03, .1, 5), DLC, Forme.placeSimple(0, 0, .32, 1, 1, 1, Math.PI / 2)],
  [Forme.cone(.04, .11, 4), DLC, Forme.placeSimple(0, .1, -.02, .5, 1, 1, -.4)], [Forme.boite(.2, .02, .07), DLC, Forme.placeSimple(0, 0, -.31)], [Forme.boite(.12, .015, .05), DLC, Forme.placeSimple(.09, -.05, .06)], [Forme.boite(.12, .015, .05), DLC, Forme.placeSimple(-.09, -.05, .06)], ...Forme.yeux(.06, .02, .2, .01)]);
const z2BatGeo = Forme.assembler([[Forme.sphere(.03, 6, 5), '#3a2f3a', Forme.placeSimple(0, 0, 0, .8, .8, 1.3)], [Forme.cone(.012, .03, 4), '#3a2f3a', Forme.placeSimple(.014, .03, .02)], [Forme.cone(.012, .03, 4), '#3a2f3a', Forme.placeSimple(-.014, .03, .02)]]);
const z2BatW = side => Forme.assembler([[Forme.boite(.13, .004, .06), '#4a3a4a', Forme.placeSimple(side * .065, 0, 0)], [Forme.boite(.07, .004, .05), '#4a3a4a', Forme.placeSimple(side * .1, 0, -.035)]]);
/* la chouette hulotte : corps, tête séparée (elle tourne !), paupières, ailes qui se replient le long des flancs */
const OWC = '#7d5f42', OWD = '#5a412b', OWF = '#c7a97f';
const z2OwlGeo = Forme.assembler([[Forme.sphere(.07, 12, 10), OWC, Forme.placeSimple(0, .08, 0, .95, 1.15, .88)], [Forme.sphere(.056, 10, 8), '#cdb185', Forme.placeSimple(0, .07, .028, .86, 1.05, .74)],
  ...[[.016, .1], [-.016, .085], [0, .062], [.022, .05], [-.02, .112], [.008, .035], [-.012, .045]].map(([x, y]) => [Forme.sphere(.005, 4, 3), '#94724f', Forme.placeSimple(x, y, .066 - Math.abs(x) * .5, .8, 2.2, .5)]),
  [Forme.sphere(.018, 6, 5), OWD, Forme.placeSimple(.03, .12, -.048)], [Forme.sphere(.016, 6, 5), OWD, Forme.placeSimple(-.028, .1, -.054)], [Forme.sphere(.014, 6, 5), OWD, Forme.placeSimple(0, .07, -.06)],
  [Forme.boite(.055, .01, .07), '#6b4e33', Forme.placeSimple(0, .022, -.065, 1, 1, 1, -.5)], [Forme.sphere(.013, 6, 5), '#b8a274', Forme.placeSimple(.02, .004, .032, 1, .5, 1.5)], [Forme.sphere(.013, 6, 5), '#b8a274', Forme.placeSimple(-.02, .004, .032, 1, .5, 1.5)]]);
const z2OwlHeadGeo = Forme.assembler([[Forme.sphere(.06, 12, 10), OWC, Forme.placeSimple(0, .035, 0, 1.12, .95, .98)], [Forme.sphere(.034, 10, 8), OWD, Forme.placeSimple(.022, .036, .036, 1, 1.1, .42)], [Forme.sphere(.034, 10, 8), OWD, Forme.placeSimple(-.022, .036, .036, 1, 1.1, .42)],
  [Forme.sphere(.03, 10, 8), OWF, Forme.placeSimple(.022, .036, .041, 1, 1.04, .42)], [Forme.sphere(.03, 10, 8), OWF, Forme.placeSimple(-.022, .036, .041, 1, 1.04, .42)], [Forme.boite(.01, .045, .012), '#8a6c4c', Forme.placeSimple(0, .045, .05)],
  [Forme.sphere(.0115, 8, 6), '#141010', Forme.placeSimple(.022, .039, .051)], [Forme.sphere(.0115, 8, 6), '#141010', Forme.placeSimple(-.022, .039, .051)], [Forme.sphere(.0033, 4, 3), '#ffffff', Forme.placeSimple(.018, .043, .061)], [Forme.sphere(.0033, 4, 3), '#ffffff', Forme.placeSimple(-.026, .043, .061)],
  [Forme.cone(.007, .02, 4), '#c9b07a', Forme.placeSimple(0, .02, .058, 1, 1, 1, 2.35)]]);
const z2OwlLidGeo = Forme.assembler([[Forme.sphere(.0145, 8, 6), '#b8986c', Forme.placeSimple(.022, 0, .0535)], [Forme.sphere(.0145, 8, 6), '#b8986c', Forme.placeSimple(-.022, 0, .0535)]]);
const z2OwlW = side => Forme.assembler([[Forme.sphere(.075, 10, 6), OWC, Forme.placeSimple(side * .072, 0, 0, 1, .09, .55)], [Forme.sphere(.05, 8, 5), OWD, Forme.placeSimple(side * .115, -.003, -.018, 1, .08, .5)], ...[0, 1, 2].map(j => [Forme.sphere(.007, 4, 3), '#b39468', Forme.placeSimple(side * (.04 + j * .03), .006, .012 - j * .004, 1, .5, 1.6)])]);
const _oA = new THREE.Matrix4(), _oB = new THREE.Matrix4();
/* aile de chouette : fold = 0 déployée (angle a), 1 repliée le long du flanc */
function z2OwlWing(mesh, i, side, a, fold) {
  const ang = a + (-1.42 - a) * fold, sx = 1 - .3 * fold;
  _oA.makeTranslation(side * (.03 + .03 * fold), .115 - .01 * fold, -.008 * fold).multiply(_oB.makeRotationX(.32 * fold)).multiply(_oB.makeRotationZ(side * ang)).multiply(_oB.makeScale(sx, 1, 1));
  mesh.setMatrixAt(i, _oB.multiplyMatrices(_zM, _oA));
}
const z2PuffGeo = Forme.sphere(1, 8, 6);
const z2Fox = Forme.enNombre(z2FoxGeo, 7), z2Bear = Forme.enNombre(z2BearGeo, 3), z2Frog = Forme.enNombre(z2FrogGeo, 14), z2Duck = Forme.enNombre(z2DuckGeo, 6), z2Kid = Forme.enNombre(z2KidGeo, 12), z2Swan = Forme.enNombre(z2SwanGeo, 4), z2Dolph = Forme.enNombre(z2DolphGeo, 6);
const z2Bat = Forme.enNombre(z2BatGeo, 10), z2BatL = Forme.enNombre(z2BatW(1), 10), z2BatR = Forme.enNombre(z2BatW(-1), 10), z2Owl = Forme.enNombre(z2OwlGeo, 3), z2OwlL = Forme.enNombre(z2OwlW(1), 3), z2OwlR = Forme.enNombre(z2OwlW(-1), 3), z2OwlH = Forme.enNombre(z2OwlHeadGeo, 3), z2OwlLid = Forme.enNombre(z2OwlLidGeo, 3);
const z2Smoke = Forme.enNombre(z2PuffGeo, 60, Forme.matiereBD({ color: '#d9d5cf', transparent: true, opacity: .6, depthWrite: false }));
for (const [m, n, th] of [[z2Fox, 4, .014], [z2Bear, 3, .02], [z2Duck, 6, .01], [z2Swan, 4, .012], [z2Dolph, 6, .016], [z2Owl, 3, .012], [z2Frog, 14, .008], [z2Kid, 12, .008]]) {
  const h = new THREE.InstancedMesh(m.geometry, Forme.matiereDuContour(th), n); h.instanceMatrix = m.instanceMatrix; h.frustumCulled = false; h.count = 0; scene.add(h); hulls.push([m, h]); }
const z2Bio = czPoints(70, .38), z2Glint = czPoints(50, .3), z2Fog = czPoints(40, 2.6);
const z2BeeGeo = Forme.assembler([[Forme.sphere(.016, 8, 6), '#ffc92e', Forme.placeSimple(0, 0, -.004, .95, .9, 1.4)], [Forme.sphere(.0162, 8, 5), '#3a2a1c', Forme.placeSimple(0, 0, -.001, 1, .95, .22)], [Forme.sphere(.0148, 8, 5), '#3a2a1c', Forme.placeSimple(0, 0, -.013, 1, .95, .22)], [Forme.sphere(.0115, 7, 5), '#ffe08a', Forme.placeSimple(0, .002, .017)], [Forme.sphere(.0085, 6, 5), '#3a2a1c', Forme.placeSimple(0, .001, .026)]]);
const z2BeeW = side => Forme.assembler([[Forme.boite(.03, .002, .016), '#ffffff', Forme.placeSimple(side * .016, .012, .002)]]);
const z2Bee = Forme.enNombre(z2BeeGeo, 16), z2BeeL = Forme.enNombre(z2BeeW(1), 16, Forme.matiereBD({ vertexColors: true, transparent: true, opacity: .75 })), z2BeeR = Forme.enNombre(z2BeeW(-1), 16, Forme.matiereBD({ vertexColors: true, transparent: true, opacity: .75 }));
var Z2M = [z2Bee, z2BeeL, z2BeeR, z2Fox, z2Bear, z2Frog, z2Duck, z2Kid, z2Swan, z2Dolph, z2Bat, z2BatL, z2BatR, z2Owl, z2OwlL, z2OwlR, z2OwlH, z2OwlLid, z2Smoke];
const okShore = q => { const h = Planete.altitude(q); return h > -.006 && h < .03 && !Planete.estPolaire(q); };
const okPond = q => { const h = Planete.altitude(q); return h < -.005 && h > -.05 && !Planete.estGelee(q) && !Planete.estPolaire(q); };
const okDeep = q => Planete.altitude(q) < -.04 && !Planete.estPolaire(q);
 
function czStart2() {
  czEnd2();
  for (let i = 0; i < 2; i++) { const c = Sphere.chercherLieu(q => Planete.convientAuxCerfs(q) && Planete.bruitDeForet(q) > .05) || Sphere.chercherLieu(Planete.convientAuxCerfs); if (c) Z2.foxes.push(new Renard({ p: c, head: Sphere.capAuHasard(c), hc: c.clone(), st: 'walk', t: 0, sc: TAILLE.fox, ph: rnd(0, 9), jump: 0 })); }
  { const c = Sphere.chercherLieu(q => Planete.convientAuxCerfs(q) && Planete.altitude(q) > .06) || Sphere.chercherLieu(Planete.convientAuxCerfs); if (c) Z2.bears.push(new Ours({ p: c, head: Sphere.capAuHasard(c), hc: c.clone(), st: 'walk', t: 0, sc: TAILLE.bear, ph: rnd(0, 9), up: 0 })); }
  for (let g = 0; g < 3; g++) { const c = Sphere.chercherLieu(okShore); if (!c) continue; for (let i = 0; i < 4; i++) { const p = Sphere.autourDe(c, .03, okShore, 20) || c.clone(); Z2.frogs.push(new Grenouille({ p, p0: p.clone(), p1: p.clone(), head: Sphere.capAuHasard(p), home: c, t: rnd(0, 4), hop: -1, sc: TAILLE.frog })); } }
  for (let f = 0; f < 2; f++) { const c = Sphere.chercherLieu(okPond); if (!c) continue; const mom = new Cane({ p: c, head: Sphere.capAuHasard(c), home: c.clone(), sc: TAILLE.duck, dip: 0, ph: rnd(0, 9) }); Z2.ducks.push({ kind: 'duck', mom, kids: Array.from({ length: f ? 3 : 4 }, (_, i) => (new Caneton({ p: Sphere.decaler(c, .012 * (i + 1), rnd(0, TAU), new V3()), head: Sphere.capAuHasard(c), sc: 1.5, ph: rnd(0, 9) }))) }); }
  { const c = Sphere.chercherLieu(okPond); if (c) { const a = new Cygne({ p: c, head: Sphere.capAuHasard(c), home: c.clone(), sc: TAILLE.swan, dip: 0, ph: 0 }); Z2.ducks.push({ kind: 'swan', mom: a, kids: [new Cygneau({ p: Sphere.decaler(c, .02, 1, new V3()), head: a.head.clone(), sc: TAILLE.swan * .95, ph: 2 })] }); } }
  { const c = Sphere.chercherLieu(okDeep); if (c) Z2.dolph.push({ p: c, h: Sphere.capAuHasard(c), m: [0, 1, 2].map(i => ({ dx: (i - 1) * .055, dy: i === 1 ? .04 : -.01, t: rnd(1, 6), dur: rnd(1, 1.3), p: c.clone() })) }); }
  { const ok = t => t.amt >= 1.5 && !Planete.estPolaire(t.p) && !Planete.estDesert(t.p), t0 = pick(trees.filter(t => ok(t) && Planete.bruitDeForet(t.p) > .03)) || pick(trees.filter(ok));
    const t1 = t0 && (Sphere.plusProche(trees, t0.p, .2, t => t !== t0 && ok(t) && t.p.dot(t0.p) < Math.cos(.05)) || pick(trees.filter(ok)));
    [t0, t1].forEach((t, i) => { if (t) Z2.owls.push(new Chouette({ p: t.p.clone(), h: Sphere.capAuHasard(t.p), tree: t, from: t, st: 'perch', t: rnd(4, 12), k: 0, id: i })); }); }
  czStart3();
}
function czEnd2() { if (!Z2M) return; Z2.pack = null; if (zSpr) for (const z of zSpr) z.visible = false; for (const k of ['zz', 'flock', 'herds', 'wolves', 'bees', 'fog', 'foxes', 'bears', 'frogs', 'ducks', 'dolph', 'bats', 'owls', 'bio', 'glint', 'smoke', 'herons', 'squirrels', 'hogs', 'carcass']) Z2[k] = []; Z2.eagle = null; z3Reset(); for (const m of Z2M) m.count = 0; z2Bio.geometry.setDrawRange(0, 0); z2Glint.geometry.setDrawRange(0, 0); z2Fog.geometry.setDrawRange(0, 0); }
function czSim2(dt) {
  const C = CZ.C;
  for (const f of Z2.foxes) {
    if ((f.gr_g || f.gr_l) && grTient(f, dt)) continue; if (f.et && ET.bete(f, f.et, dt)) continue; if (f.ot && OT.renard(f, dt)) continue; if (f.rnj && RN.renard(f, dt)) continue; if (f.cra && CAR.tenir('fox', f, dt)) continue; if (f.rg && f.rg.rn && f.rg.rn.k !== 'reve' && RN.on) { f.moving = 0; continue; } if (f.apprendreLeBond(dt)) continue; if (GN.on && GNC.renard(f, dt)) continue; const day = !Horloge.faitNuit(f.p) && f.p.dot(sunDir) > .25;
    if (f.st === 'pounce') { if (f.mouse && f.jump < .9 && f.jump + dt / .7 >= .9) burst(0, f.p, ECO.si === 3 ? ['#ffffff', '#eaf4ff'] : ['#8fbf5a', '#6f5a40'], 8, .6, 1.1, .8, .05, 3); f.jump += dt / .7; Animal.faireAvancer({ p: f.p, h: f.head }, .03, dt); if (f.jump >= 1) { f.mouse = 0; f.st = f.meal ? 'eat' : 'sit'; f.t = f.meal ? 9 : rnd(1.5, 3); f.jump = 0; f.meal = 0; } continue; }
    if (f.st === 'eat') { f.moving = 0; if ((f.t -= dt) <= 0) f.st = 'sit'; continue; }
    if (day && f.dormirAuTerrier(dt)) continue; if (day) { f.st = 'sleep'; f.moving = 0; continue; } if (f.st === 'sleep') { f.st = 'sit'; f.t = rnd(1, 3); } if (!f.kit && !f.mere && CAR.tenir('fox', f, dt)) continue;
    f.cd = (f.cd || 0) - dt; if (f.st === 'hogSniff') continue;
    if (f.st === 'stalk' || f.st === 'listen') { f.muloter(dt); continue; }
    if (f.cd <= 0 && f.st !== 'chase' && Math.random() < dt * .4) { const v = Sphere.plusProche(Z3.voles, f.p, .2, v => v.st === 'out' || v.st === 'up' || v.sub); if (v && (!VG.on || f.en < .9)) { f.st = 'stalk'; f.vole = v; continue; } }
    if (f.st === 'chase') { const r = f.prey; f.t -= dt; if (!r || !r.alive || f.t <= 0) { f.st = 'sit'; f.t = rnd(2, 4); f.cd = VG.on ? 8 + 25 * (f.en ?? .5) : rnd(25, 40); continue; }
      if (f.p.dot(r.p) > Math.cos(.02)) { f.st = 'pounce'; f.jump = 0; f.cd = VG.on ? 8 + 40 * (f.en ?? .5) : rnd(25, 40); r.stam = 2; if (Math.random() < (VG.on ? (rabbits.length < 7 ? .06 : .75) : .35)) { r.alive = false; f.meal = 1; if (VG.on) { f.en = Math.min(1, (f.en ?? .5) + VIE.repas); VG.st.meal++; } CZ.evenement('foxmeal', f.p); } else CZ.evenement('chase', f.p); continue; } Animal.marcherVers(f, r.p, VG.on ? .056 : .036, dt, Planete.estTerre); continue; }
    if (f.cd <= 0 && Math.random() < dt * .5) { const r = Sphere.plusProche(rabbits, f.p, VG.on ? .125 : .14, r => r.alive); if (r && (!VG.on || (f.en ?? 0) < .92 && !f.leave)) { f.st = 'chase'; f.prey = r; f.t = rnd(3.5, 5.5) + (VG.on ? 1.5 : 0); continue; } }
    if (f.st === 'sit') { f.moving = 0; if ((f.t -= dt) <= 0) { f.st = 'walk'; f.tg = null; } continue; }
    if (!f.tg) f.tg = f.jouerAuRuisseau() || f.allerJouer() || VG.roder(f) || Sphere.autourDe(f.hc, .14, Planete.convientAuxCerfs, 15) || f.hc.clone();
    if (Animal.marcherVers(f, f.tg, .014, dt, Planete.convientAuxCerfs) || f.done) { f.done = false; f.tg = null; if (Math.random() < .4) { f.st = 'pounce'; f.jump = 0; } else { f.st = 'sit'; f.t = rnd(2, 6); } }
  }
  for (const b of Z2.bears) {
    if (b.gr_g && grTient(b, dt)) continue; if (GN.on && GN.ours(b, dt)) continue; if (b.copierSaMere(dt)) continue; if (ECO.si === 3 && ECO.f > .1 || Horloge.faitNuit(b.p) && !b.ea && !eaMonte()) { b.st = 'sleep'; b.moving = 0; b.ea = null; continue; } if (b.st === 'sleep') { b.st = 'walk'; b.tg = null; }
    if (b.pecher(dt)) continue;
    if (b.st === 'stand') { b.moving = 0; if ((b.t -= dt) <= 0) b.st = 'walk'; continue; }
    if (b.st === 'sniff') { b.moving = 0; if ((b.t -= dt) <= 0) { b.st = 'walk'; b.tg = null; } continue; }
    if (b.st === 'toTree') { if (Animal.marcherVers(b, b.tg, .007, dt, q => Planete.altitude(q) > -.012 && !Planete.estPolaire(q)) || b.done) { b.done = false; b.st = 'scratch'; b.t = rnd(7, 11); CZ.evenement('scratch', b.p); Carnet.remarquer('scratch', b.p); b.trouverDuMiel(); } continue; }
    if (b.st === 'scratch') { const tr = b.tree; b.moving = 0; if (tr) { _zt.copy(b.p).sub(tr.p).addScaledVector(b.p, -b.p.dot(_zt)); if (b.hive) _zt.negate(); if (_zt.lengthSq() > 1e-12) b.head.lerp(_zt.normalize(), Math.min(1, dt * 3)).addScaledVector(b.p, -b.p.dot(b.head)).normalize();
        if (ECO.si !== 3 && Math.random() < dt * 2.5) CZ.drift.push({ n: Sphere.decaler(tr.p, rnd(0, .012), rnd(0, TAU), new V3()), r: Planete.rayonDuSol(tr.p) + Dessin.cime(tr) * rnd(.6, 1), t: 0, wind: Sphere.capAuHasard(tr.p).multiplyScalar(rnd(.002, .006)), ph: rnd(0, 9), spin: rnd(2, 4), fall: -rnd(.15, .3), size: .05, col: ECO.si === 2 ? pick(['#e0892e', '#c9562a', '#f2c14e']) : pick(['#5aa83a', '#7cc24a', '#3f8a2e']), life: rnd(3, 5) }); }
      if ((b.t -= dt) <= 0) { b.st = 'walk'; b.tg = null; if (b.hive) { b.tg = Sphere.autourDe(b.p, .2, q => Planete.convientAuxCerfs(q) && q.dot(b.p) < Math.cos(.12), 20); b.hive = null; b.hcd = rnd(140, 220); } } continue; }
    const bok = q => Planete.altitude(q) > -.012 && !Planete.estPolaire(q) && !Planete.estDesert(q);
    if (b.st === 'toFish') { if (Animal.marcherVers(b, b.tg, .008, dt, bok) || b.done) { b.done = false; b.st = 'fish'; b.t = rnd(12, 18); b.ft = 1.5; } continue; }
    if (b.st === 'fish') { b.moving = 0; b.swipe = Math.max(0, (b.swipe || 0) - dt); b.eatT = Math.max(0, (b.eatT || 0) - dt); if (!(b.eatT > 0) && (b.ft -= dt) <= 0) { b.ft = rnd(2, 4); const sea = Sphere.autourDe(b.p, .065, q => Planete.altitude(q) < -.004, 26);
        if (sea) { const h = _zt.copy(b.p).sub(sea).addScaledVector(sea, -sea.dot(_zt)).normalize().clone(); CZ.fish.push({ p: sea, h, t: .35, dur: 1, hi: .35, c: pick(['#c9d6e3', '#ff9a3c']) }); b.swipe = .6; if (Math.random() < .4) { b.eatT = 5; b.t = Math.max(b.t, 6); CZ.evenement('bearfish', b.p); Carnet.remarquer('bearfish', b.p); } } }
      if ((b.t -= dt) <= 0) { b.st = 'walk'; b.tg = b.hc.clone(); } continue; }
    if (!b.tg) b.tg = Sphere.autourDe(b.hc, .13, Planete.convientAuxCerfs, 15) || b.hc.clone();
    if (Animal.marcherVers(b, b.tg, b.chase > 0 ? .017 : .007, dt, bok) || b.done) { b.done = false; b.tg = null; const hv = ZA.foret(b); if (hv) { b.st = 'toTree'; b.tree = hv.tree; b.hive = hv; b.tg = hv.p.clone().addScaledVector(hv.o, .024).normalize(); b.hcd = 60; continue; } const sh = ECO.si !== 3 && Math.random() < (ECO.si ? .4 : .28) && Sphere.autourDe(b.hc, .3, okShore, 40);
      const tr = !sh && Math.random() < .5 && Sphere.plusProche(trees, b.p, .12, t => t.amt >= 1.5);
      if (sh) { b.st = 'toFish'; b.tg = sh; } else if (tr) { b.st = 'toTree'; b.tree = tr; b.tg = Sphere.decaler(tr.p, .007, rnd(0, TAU), new V3()); } else if (Math.random() < .45) { b.st = 'stand'; b.t = rnd(2.5, 4); } else { b.st = 'sniff'; b.t = rnd(3, 7); } }
  }
  for (const f of Z2.frogs) {
    if (EP.on && EP.chanter(f, dt)) continue; if (f.hop >= 0) { f.hop += dt / .45; const k = Math.min(1, f.hop); f.p.copy(f.p0).lerp(f.p1, k).normalize(); if (f.bug && f.hop > .5) { RV.avaler(f); } if (f.hop >= 1) { f.hop = -1; if (Planete.altitude(f.p) < 0 && Math.random() < .7) spawnPart(2, f.p.clone().multiplyScalar(R + .01), f.p, 0, 0, .8, .1, '#fff'); } continue; }
    if ((f.t -= dt) <= 0) { f.t = rnd(1.5, 6); const q = RV.grenouille(f) || Sphere.autourDe(f.home, .035, q => Planete.altitude(q) > -.012 && Planete.altitude(q) < .03, 10); if (q) { f.p0.copy(f.p); f.p1.copy(q); _zt.copy(q).addScaledVector(f.p, -f.p.dot(q)); if (_zt.lengthSq() > 1e-12) f.head.copy(_zt.normalize()); f.hop = 0; } }
  }
  for (const fam of Z2.ducks) {
    const m = fam.mom; m.dip = Math.max(0, m.dip - dt); if (!m.tg || Animal.marcherVers(m, m.tg, fam.kind === 'swan' ? .005 : .006, dt, okPond) || m.done) { m.done = false; m.tg = Sphere.autourDe(m.home, .09, okPond, 15) || m.home.clone(); if (fam.kind === 'duck' && Math.random() < .3) m.dip = 2; } pfCane(fam, dt);
    if (fam.kind === 'swan' && SWN.on) SWN.avancer(fam, dt); else fam.kids.forEach((k, i) => { const lead = fam.kind === 'swan' ? m : i ? fam.kids[i - 1] : m, want = fam.kind === 'swan' ? .04 : ECO.si > 1 ? .034 : i ? .023 : .029;
      if (k.p.dot(lead.p) < Math.cos(want)) Animal.marcherVers(k, lead.p, fam.kind === 'swan' ? .006 : .0075, dt, () => true); else { k.moving = 0; if (fam.kind === 'swan') k.head.lerp(m.head, Math.min(1, dt)).addScaledVector(k.p, -k.p.dot(k.head)).normalize(); } });
    if (Math.random() < dt * .5 && m.moving) spawnPart(2, m.p.clone().multiplyScalar(R + .01), m.p, 0, 0, 1.4, .1, '#fff');
  }
  for (const pod of Z2.dolph) {
    const ahead = _zt.copy(pod.p).addScaledVector(pod.h, .15).normalize(); if (!okDeep(ahead) && !(pod.hunt && !(pod.out > 0))) Animal.faireTourner(pod, dt * (pod.hunt ? 1.8 : 1.1)); else Animal.faireTourner(pod, Math.sin(T * .07) * dt * .1); Animal.faireAvancer(pod, .02, dt);
    _zx.crossVectors(pod.p, pod.h);
    for (const d of pod.m) { d.p.copy(pod.p).addScaledVector(pod.h, d.dy).addScaledVector(_zx, d.dx).normalize(); const t0 = d.t; d.t -= dt;
      if (t0 > 0 && d.t <= 0) { spawnPart(2, d.p.clone().multiplyScalar(R + .01), d.p, 0, 0, 1, .16, '#fff'); Sons.bruit('plip', d.p); }
      if (d.t <= -d.dur) { d.t = rnd(2.5, 6.5); burst(0, d.p.clone().addScaledVector(pod.h, .03).normalize(), ['#ffffff', '#cfe8ff'], 6, .3, 1.1, .6, .05, 3); spawnPart(2, d.p.clone().addScaledVector(pod.h, .03).normalize().multiplyScalar(R + .01), d.p, 0, 0, 1.1, .18, '#fff'); if (Math.random() < .07) CZ.evenement('dolph', d.p); } }
  }
  z2Owls(dt);
  ALARM.vivre(dt);
}
/* le cygne : le cou se courbe, la tête plonge chercher les herbes, et le couple se salue */
function z2SwanPose(i, m, now) { const c = Math.sin(now * .21 + m.ph * 2), dip = m.moving ? 0 : clamp((c - .55) * 4, 0, 1), sal = clamp((-c - .8) * 6, 0, 1); rgSet(z2Swan, i, 0, 0, dip * 2.1 + sal * .35 * Math.sin(now * 5) + .05 * Math.sin(now * .9 + m.ph), Math.sin(now * 8) * (dip > .5 ? .6 : 0), (1 - dip) * .6 * Math.sin(now * .37 + m.ph)); }
function czFrame2(rdt, now, vc, day) {
  const va = vanim, nightV = vc.dot(sunDir) < -.08;
  let i = 0;
  for (const f of Z2.foxes) { if (!f.vp) f.vp = f.p.clone(); else Dessin.suivreLeSol(f.vp, f.p, Math.min(1, rdt * 6)); const ph = va * 11 + f.ph, k = f.jump;
    if (f.st === 'sit') gjFace(f.p, f.head); const run = f.st === 'chase', slp = f.st === 'sleep', q = { g: run || f.st === 'pounce' || f.st === 'roule' || f.st === 'plonge' && f.pl < .8 ? 1 : 0, as: f.st === 'sit' ? 1 : 0, f: slp ? 1 : f.st === 'stalk' ? .35 : 0, h: slp ? .5 : f.st === 'eat' ? 1.25 + .12 * Math.sin(now * 6) : f.sniff ? 1.1 + .08 * Math.sin(now * 13) : f.st === 'stalk' ? .35 : f.st === 'listen' ? .25 : f.st === 'oreille' ? .55 + .12 * Math.sin(now * 2.6) : f.st === 'sit' ? .28 : .1, y: slp ? 1.5 : f.moving || f.st === 'eat' ? 0 : f.st === 'listen' || f.st === 'oreille' ? .5 * Math.sin(now * 1.3 + f.ph) : Dessin.regardVague(now, f.ph, .8), tp: run ? .15 : f.st === 'sit' ? -.5 : slp ? 0 : -.15 }, r = GESTE.etape(f, rdt, .16 * f.sc, q);
    const lift = (f.st === 'pounce' ? Math.sin(Math.PI * k) * .28 : run ? Math.abs(Math.sin(r.ph * .5)) * .05 : Math.abs(Math.sin(r.ph)) * .02 * r.a) - r.f * .115 * f.sc, pitch = f.st === 'plonge' ? f.inclinaisonDuPlongeon() : f.st === 'pounce' ? (f.mouse ? (k < .5 ? -.9 * (1 - k * 2) : (k - .5) * 3.4) : (k - .5) * 1.6) : 0;
    Dessin.repereEn(f.vp, Dessin.tourDeFace(f.vp, f.head), Planete.rayonDuSol(f.vp) + lift * (f.mouse ? 1.5 : 1) + f.hauteurDeLaCulbute() + (f.st === 'plonge' ? f.hauteurDuPlongeon() : 0), f.sc, pitch, f.roulerParTerre() + (f.st === 'plonge' && f.pl > .16 && f.pl < .74 ? .16 * Math.sin(now * 11) : 0), 0, slp ? 1 + .03 * Math.sin(now * 1.4 + f.ph) : 1); GJ.poserEn(z2Fox, i, r, slp ? -2.1 : f.st === 'plonge' ? .7 * Math.sin(now * 15) : f.st === 'stalk' ? .35 * Math.sin(now * 5) : f.moving ? .15 * Math.sin(r.ph) : .3 * Math.sin(now * 1.1 + f.ph)); z2Fox.setMatrixAt(i++, _zM); }
  z2Fox.count = i; i = 0;
  for (const b of Z2.bears) { if (b.tan) { b.vp = b.p.clone(); continue; } if (!b.vp) b.vp = b.p.clone(); else Dessin.suivreLeSol(b.vp, b.p, Math.min(1, rdt * 6)); b.up += ((b.st === 'stand' || b.st === 'scratch' ? 1 : 0) - b.up) * Math.min(1, rdt * 2.5); const slp = b.st === 'sleep', r = GESTE.etape(b, rdt, .21 * b.sc, { f: slp ? 1 : 0, h: slp ? .6 : b.st === 'sniff' ? .95 + .1 * Math.sin(now * 5) : b.st === 'fish' ? (b.eatT > 0 ? 1.1 + .1 * Math.sin(now * 7) : .5 - (b.swipe || 0) * .5) : b.up > .3 ? .5 : .15, y: slp ? .8 : b.moving ? .12 * Math.sin(b.rg ? b.rg.ph : 0) : Dessin.regardVague(now, b.ph, .6), g: b.chase > 0 || b.st === 'roule' ? 1 : 0 }); r.mg = b.st === 'sniff';
    Dessin.repereEn(b.vp, Dessin.tourDeFace(b.vp, b.head), Planete.rayonDuSol(b.vp) - r.f * .13 * b.sc + b.hauteurDeLaCulbute() * 1.4, b.sc, -1.05 * b.up + (b.st === 'fish' ? .1 - (b.swipe || 0) * .3 : 0), b.moving ? Math.sin(r.ph) * .07 : b.st === 'fish' ? Math.sin((b.swipe || 0) * 10) * .2 : b.st === 'scratch' ? Math.sin(now * 6 + b.ph) * .2 : b.st === 'roule' ? b.roulerParTerre() : b.up * Math.sin(now * 1.5) * .08, 0, slp ? .97 + .04 * Math.sin(now * 1.1 + b.ph) : 1); GJ.poserEn(z2Bear, i, r); z2Bear.setMatrixAt(i++, _zM); }
  z2Bear.count = i; i = 0;
  if (ECO.si !== 3) for (const f of Z2.frogs) { const k = f.hop >= 0 ? Math.min(1, f.hop) : 0, land = Planete.altitude(f.p) > 0; f.dormirDansLaVase(rdt, now); { const ng = !land && f.hop < 0, d = f.hop >= 0 ? Math.sin(Math.PI * Math.min(1, k * 1.15)) : 0; rgSet(z2Frog, i, f.hop >= 0 ? -.9 : -.9 + (ng ? Math.sin(now * 3 + f.t) : 0), f.hop >= 0 ? .3 + 1.1 * d : ng ? .5 : 0, f.hop >= 0 ? -.4 * d : 0, 0, f.hop >= 0 ? 0 : Dessin.regardVague(now, f.t || 0, .5), f.hop >= 0 || ng ? 0 : .75, 1); } z2Frog.setMatrixAt(i++, _zM); }
  z2Frog.count = i;
  let di = 0, ki = 0, si = 0;
  for (const fam of Z2.ducks) { const m = fam.mom, bob = R + .012 * Math.sin(now * 2 + m.ph);
    if (fam.kind === 'swan') { Dessin.repereEn(m.p, Dessin.tourDeFace(m.p, m.head), bob, m.sc, 0, Math.sin(now + 1) * .04); if (si < 4) { z2SwanPose(si, m, now); z2Swan.setMatrixAt(si++, _zM); } }
    else { Dessin.repereEn(m.p, Dessin.tourDeFace(m.p, m.head), bob, m.sc, m.dip > 0 ? 1.15 * Math.sin(Math.PI * Math.min(1, (2 - m.dip) / 2)) : 0, Math.sin(now * 1.3) * .05); if (di < 6) { rgSet(z2Duck, di, 0, 0, .15 * Math.max(0, Math.sin(now * 5 + m.ph)) * (m.moving ? 1 : .2), Math.sin(now * 9) * (Math.sin(now * .5 + m.ph) > .8 ? .8 : 0), m.moving ? 0 : Dessin.regardVague(now, m.ph, 1)); z2Duck.setMatrixAt(di++, _zM); } }
    for (const k of fam.kids) { Dessin.repereEn(k.p, Dessin.tourDeFace(k.p, k.head), R + .01 * Math.sin(now * 2.6 + k.ph), fam.kind === 'swan' ? k.sc : ECO.si === 0 ? 1.05 + ECO.f * .4 : 1.5, k.plongerLaTete(now), Math.sin(now * 2 + k.ph) * .08);
      if (fam.kind === 'swan') { if (si < 4) { z2SwanPose(si, k, now); z2Swan.setMatrixAt(si++, _zM); } } else if (ki < 12) { if (ECO.si <= 1) z2Kid.setMatrixAt(ki++, _zM); else if (di < 6) { Dessin.repereEn(k.p, Dessin.tourDeFace(k.p, k.head), R + .01 * Math.sin(now * 2.6 + k.ph), 1.4, 0, 0); rgSet(z2Duck, di, 0, 0, 0, 0, Dessin.regardVague(now, k.ph, .7)); z2Duck.setMatrixAt(di++, _zM); } } } }
  z2Duck.count = di; z2Kid.count = ki; z2Swan.count = si; i = 0;
  for (const pod of Z2.dolph) for (const d of pod.m) { const k = d.t < 0 ? clamp(-d.t / d.dur, 0, 1) : -1, r = k >= 0 ? R - .12 + Math.sin(Math.PI * k) * .85 : R - (pod.hunt ? .1 : .22);
    Dessin.repereEn(d.p, Dessin.tourDeFace(d.p, pod.h), r, 1.4, k >= 0 ? (k - .5) * 2.4 : .02 * Math.sin(now + d.dx * 40), k >= 0 ? Math.sin(k * 6) * .15 : 0); rgSet(z2Dolph, i, -now * (pod.hunt ? 11 : 7) + d.dx * 60, .07, 0, 0); z2Dolph.setMatrixAt(i++, _zM); }
  z2Dolph.count = i;
  /* chauves-souris au crépuscule */
  const batWant = (CZ.C.crep || (nightV && CZ.C.nuit)) && ECO.si !== 3 ? (MOBILE ? 6 : 10) : 0;
  if (Z2.bats.length < batWant && Math.random() < rdt * 3) { const q = Sphere.autourDe(vc, .3, q => Planete.altitude(q) > .01 && !Planete.estPolaire(q), 8); if (q) Z2.bats.push({ p: q, h: Sphere.capAuHasard(q), t: 0, life: rnd(20, 40), alt: rnd(.4, 1.1), ph: rnd(0, 9), k: 0 }); }
  i = 0;
  for (const b of Z2.bats) { b.t += rdt; b.turn = (b.turn || 0) + (rnd(-1, 1) * 14 - (b.turn || 0)) * rdt * 2; Animal.faireTourner(b, b.turn * rdt); Animal.faireAvancer(b, .035, rdt);
    const gone = b.t > b.life || !batWant || b.p.dot(vc) < Math.cos(.5); b.k = clamp(b.k + (gone ? -rdt : rdt), 0, 1); if (gone && b.k <= 0) b.dead = true; if (i >= 10) continue;
    const fl = Math.sin(now * 26 + b.ph) * 1.1; Dessin.repereEn(b.p, Dessin.tourDeFace(b.p, b.h), gfHaut(b, b.alt) + .1 * Math.sin(now * 3 + b.ph), 1.4 * b.k, 0, Math.sin(now * 5 + b.ph) * .3); z2Bat.setMatrixAt(i, _zM); Dessin.aile(z2BatL, i, 1, fl, 0); Dessin.aile(z2BatR, i, -1, fl, 0); i++; }
  Z2.bats = Z2.bats.filter(b => !b.dead); z2Bat.count = z2BatL.count = z2BatR.count = i; i = 0;
  z2OwlFrame(rdt, now);
  /* fumée des cheminées : le soir, la nuit, l'hiver */
  const smokeOn = ECO.si === 3 || ECO.si === 2 || CZ.C.crep || CZ.C.nuit || CZ.C.aube;
  if (smokeOn && (Z2.smT -= rdt) <= 0) { Z2.smT = .35; for (const c of cols) { if (c.p.dot(vc) < Math.cos(.6) || Z2.smoke.length >= 60) continue; const hs = c.blds.filter(b => b.t === 'maison'); if (!hs.length) continue; const src = pick(hs).p, top = .55; Z2.smoke.push({ p: src.clone(), r: Planete.rayonDuSol(src) + top, t: 0, life: rnd(3.5, 5), w: Sphere.capAuHasard(src).multiplyScalar(.006), s: rnd(.035, .05) }); } }
  i = 0;
  for (const s of Z2.smoke) { s.t += rdt; if (s.t > s.life) continue; const k = s.t / s.life; s.r += rdt * .22; s.p.addScaledVector(s.w, rdt).normalize();
    const sc = s.s * (1 + k * 2.4) * (k > .8 ? (1 - k) / .2 : 1); _zR.makeScale(sc, sc, sc).setPosition(_zp.copy(s.p).multiplyScalar(s.r)); z2Smoke.setMatrixAt(i++, _zR); }
  Z2.smoke = Z2.smoke.filter(s => s.t <= s.life); z2Smoke.count = i;
  /* plancton lumineux (nuit) et reflets du soleil (jour) sur la mer */
  const pts = (arr, mesh, want, spawn, upd) => { if (arr.length < want && Math.random() < rdt * 20) { const o = spawn(); if (o) arr.push(o); } const P = mesh.geometry.attributes.position.array, Cc = mesh.geometry.attributes.color.array; let n = 0;
    for (const o of arr) { o.t += rdt; if (o.t > o.life || n >= want + 10) { o.dead = true; continue; } const [r, b, cr, cg, cb] = upd(o); P[n * 3] = o.p.x * r; P[n * 3 + 1] = o.p.y * r; P[n * 3 + 2] = o.p.z * r; Cc[n * 3] = cr * b; Cc[n * 3 + 1] = cg * b; Cc[n * 3 + 2] = cb * b; n++; }
    mesh.geometry.setDrawRange(0, n); mesh.geometry.attributes.position.needsUpdate = mesh.geometry.attributes.color.needsUpdate = true; return arr.filter(o => !o.dead); };
  Z2.bio = pts(Z2.bio, z2Bio, nightV ? (MOBILE ? 36 : 60) : 0, () => { const q = Sphere.autourDe(vc, .35, q => { const h = Planete.altitude(q); return h < -.003 && h > -.06 && !Planete.estGelee(q); }, 6); return q && { p: q, t: 0, life: rnd(4, 8), ph: rnd(0, 9) }; },
    o => [R + .015, Math.sin(Math.PI * o.t / o.life) * (.55 + .45 * Math.sin(now * 3 + o.ph)), .25, .9, 1]);
  Z2.glint = pts(Z2.glint, z2Glint, day ? (MOBILE ? 25 : 45) : 0, () => { const q = Sphere.autourDe(vc, .3, q => Planete.altitude(q) < -.01 && !Planete.estGelee(q) && q.dot(sunDir) > .35, 6); return q && { p: q, t: 0, life: rnd(.4, 1.2), ph: rnd(0, 9) }; },
    o => [R + .02, Math.sin(Math.PI * o.t / o.life) * .9, 1, 1, .9]);
  /* abeilles : les jours de printemps et d'été, autour des fleurs */
  const beeWant = day && ECO.si <= 1 && !CZ.C.rain ? (MOBILE ? 8 : 16) : 0;
  if (Z2.bees.length < beeWant && Math.random() < rdt * 3) { const g = Sphere.plusProche(grass, vc, .3, g => g.bloom > 0 && g.amount > .2 && Math.random() < .3), f5 = Z5.plusProche(vc, .28), a = f5 ? f5.p.clone() : g ? g.p.clone() : Sphere.autourDe(vc, .28, q => { const h = Planete.altitude(q); return h > LAND && h < .1 && !Planete.estPolaire(q) && !Planete.estDesert(q); }, 8);
    if (a) for (let n = Math.floor(rnd(1, 4)); n > 0 && Z2.bees.length < beeWant; n--) { const fx = plAutre(a, .1), a2 = fx ? fx.p.clone() : Sphere.decaler(a, rnd(.012, .04), rnd(0, TAU), new V3()); Z2.bees.push({ a: a2, fl: fx, ft: fx ? flTop(fx) : 0, q: a2.clone(), h: Sphere.capAuHasard(a2), ph: rnd(0, 9), w: rnd(.9, 1.6) * (Math.random() < .5 ? 1 : -1), t: 0, life: rnd(18, 35), k: 0, hop: rnd(2, 5) }); if (fx) plPrend(fx, Z2.bees[Z2.bees.length - 1]); } }
  i = 0;
  for (const b of Z2.bees) { b.t += rdt; const gone = b.t > b.life || !beeWant || b.a.dot(vc) < Math.cos(.5); b.k = clamp(b.k + (gone ? -rdt : rdt), 0, 1); if (gone && b.k <= 0) { b.dead = true; continue; }
    if (b.angry) { b.a.copy(b.angry.p); if (b.angry.st !== 'scratch' && b.life - b.t > 2) b.life = b.t + 2; }
    else if ((b.hop -= rdt) <= 0 || b.fl && !plPrend(b.fl, b)) { b.hop = rnd(2, 5); const f = plAutre(b.a, .09, b, b.fl); if (f) { plPrend(f, b); b.fl = f; b.a = f.p.clone(); b.ft = flTop(f); } else { b.ft = 0; b.fl = null; const g = Sphere.plusProche(grass, b.a, .05, g => g.amount > .1 && g.p.dot(b.a) < .99999); if (g) b.a = g.p.clone(); } }
    const ang = now * b.w * 2.2 + b.ph, rr = b.angry ? .016 + .008 * Math.sin(now * 2.3 + b.ph) : b.ft ? .0045 + .003 * Math.sin(now * 1.7 + b.ph) : .008 + .004 * Math.sin(now * 1.7 + b.ph); Sphere.repere(b.a); const np = _zp.copy(b.a).addScaledVector(_b1, Math.cos(ang) * rr).addScaledVector(_b2, Math.sin(ang) * rr).normalize();
    _zt.copy(np).sub(b.q); if (_zt.lengthSq() > 1e-12) b.h.copy(_zt).normalize(); b.q.lerp(np, Math.min(1, rdt * 4)).normalize(); if (i >= 16) continue;
    Dessin.repereEn(b.q, b.h, Planete.rayonDuSol(b.q) + (b.angry ? .22 + .07 * Math.sin(now * 3.1 + b.ph * 3) : b.ft ? b.ft + .02 + .02 * Math.sin(now * 2.3 + b.ph * 3) : .09 + .04 * Math.sin(now * 2.3 + b.ph * 3)), 2.6 * b.k, 0, Math.sin(now * 9 + b.ph) * .15); z2Bee.setMatrixAt(i, _zM); const fl = Math.sin(now * 60 + b.ph) * .8; Dessin.aile(z2BeeL, i, 1, fl, 0); Dessin.aile(z2BeeR, i, -1, fl, 0); i++; }
  Z2.bees = Z2.bees.filter(b => !b.dead); z2Bee.count = z2BeeL.count = z2BeeR.count = i;
  /* la pluie ride la mer */
  for (const st of storms) if (st.raining && st.p.dot(vc) > Math.cos(.55)) { let n = rdt * (PERF.lowFx ? 3 : 8); while (n > 1 || Math.random() < n) { n--; const q = Sphere.autourDe(st.p, .13, q => Planete.altitude(q) < -.004 && !Planete.estGelee(q), 2); if (q) spawnPart(2, q.clone().multiplyScalar(R + .01), q, 0, 0, .7, .06, '#fff'); } }
  /* brume du matin, couchée dans les vallées */
  Z2.fog = pts(Z2.fog, z2Fog, CZ.C.aube && ECO.si !== 1 ? (MOBILE ? 22 : 34) : 0, () => { const q = Sphere.autourDe(vc, .32, q => { const h = Planete.altitude(q); return h > LAND && h < .045 && !Planete.estPolaire(q) && !Planete.estDesert(q); }, 6); return q && { p: q, t: 0, life: rnd(8, 14), ph: rnd(0, 9), w: Sphere.capAuHasard(q).multiplyScalar(.004) }; },
    o => { o.p.addScaledVector(o.w, rdt).normalize(); const b = Math.sin(Math.PI * o.t / o.life) * .13; return [Planete.rayonDuSol(o.p) + .12 + o.t * .006, b, 1, 1, 1.05]; });
  czFrame3(rdt, now);
  for (const m of Z2M) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
}
function czCtx2(C, vc) {
  const near = (L, a) => L.some(e => e.p.dot(vc) > Math.cos(a));
  Object.assign(C, { fox: near(Z2.foxes, .35), bear: near(Z2.bears, .35) && ECO.si !== 3, frog: ECO.si !== 3 && near(Z2.frogs, .3), duck: Z2.ducks.some(f => f.kind === 'duck' && f.mom.p.dot(vc) > Math.cos(.35)), swan: Z2.ducks.some(f => f.kind === 'swan' && f.mom.p.dot(vc) > Math.cos(.35)),
    dolph: near(Z2.dolph, .45), bat: Z2.bats.length > 2, owl: Z2.owls.some(o => o.st === 'fly' && o.p.dot(vc) > Math.cos(.4)), bio: Z2.bio.length > 10, glint: Z2.glint.length > 10, smoke: Z2.smoke.length > 6, bee: Z2.bees.length > 3, fog: Z2.fog.length > 10, sheep: Z2.flock.some(s => s.p.dot(vc) > Math.cos(.3)), lamb: Z2.flock.some(s => s.lamb && s.p.dot(vc) > Math.cos(.3)), wolf: Z2.wolves.some(w => w.p.dot(vc) > Math.cos(.35)), hunt: z2Hunting() && Z2.pack.st === 'hunt' && Z2.wolves.some(w => w.p.dot(vc) > Math.cos(.45)), rainsea: C.rain && C.sea,
    rabbit: rabbits.some(r => r.alive && r.p.dot(vc) > Math.cos(.3)), crow: crows.some(k => k.p.dot(vc) > Math.cos(.35)), beaver: beavers.some(b => b.p.dot(vc) > Math.cos(.35)), eagle: !!Z2.eagle && Z2.eagle.p.dot(vc) > Math.cos(.4), heron: Z2.herons.some(h => h.p.dot(vc) > Math.cos(.3)), squirrel: Z2.squirrels.some(q => q.p.dot(vc) > Math.cos(.3)), hog: Z2.hogs.some(g => g.st !== 'sleep' && g.p.dot(vc) > Math.cos(.3)), carcass: Z2.carcass.some(c => c.p.dot(vc) > Math.cos(.3)), bf: CZ.bf.length > 3, kids: ECO.si <= 1 && Z2.ducks.some(f => f.kind === 'duck' && f.mom.p.dot(vc) > Math.cos(.35)) });
  czCtx5(C, vc);
}
function czPOIs2(L) {
  for (const pod of Z2.dolph) L.push({ k: 'dolph', p: pod.p, d: 17, w: 3 });
  for (const h of Z2.herds) if (h.lead) L.push({ k: 'flock', p: h.lead.p, d: 16, w: 1.8 });
  if (Z2.pack && Z2.wolves[0]) { const st = Z2.pack.st; L.push({ k: 'wolf', p: Z2.wolves[0].p, d: st === 'hunt' ? 17.5 : 16, w: { hunt: 9, feast: 3, howl: 5, roam: 1.6, rest: .6 }[st] }); }
  for (const f of Z2.ducks) L.push({ k: f.kind, p: f.mom.p, d: 15, w: 2 });
  for (const f of Z2.foxes) if (f.st !== 'sleep') L.push({ k: 'fox', p: f.p, d: 15, w: f.st === 'chase' ? 6 : 2 });
  for (const b of Z2.bears) if (b.st !== 'sleep') L.push({ k: 'bear', p: b.p, d: 15.5, w: b.st === 'fish' ? 4 : 2 });
  for (const o of Z2.owls) if (o.st === 'fly') L.push({ k: 'owl', p: o.p, d: 16, w: 3 });
  const E = Z2.eagle; if (E) L.push({ k: 'eagle', p: E.p, d: 17.5, w: { dive: 8, carry: 4, scav: 6, flee: 5, fish: 9, steal: 10, eat: 4, perch: 2 }[E.st] || (E.mob > .5 ? 8 : 1.2) });
  for (const h of Z2.herons) L.push({ k: 'heron', p: h.p, d: 15, w: h.st === 'fly' ? 3 : 1.4 });
  for (const q of Z2.squirrels) L.push({ k: 'squirrel', p: q.p, d: 14.5, w: q.st === 'ground' || q.st === 'run' || q.chat > 0 ? 2.5 : .6 });
  for (const g of Z2.hogs) if (g.st !== 'sleep') L.push({ k: 'hog', p: g.p, d: 14.5, w: g.st === 'curl' ? 7 : 1.6 });
  for (const c of Z2.carcass) L.push({ k: 'carcass', p: c.p, d: 15.5, w: crows.some(k => k.cz && k.cz.job === 'scav' && k.cz.on) || (E && E.st === 'scav') ? 6 : 1 });
  for (const k of crows) if (k.cz && k.cz.on && k.cz.job === 'ride') L.push({ k: 'ride', p: k.p, d: 14.5, w: 5 });
  if (crows.some(k => k.cz && k.cz.job === 'mob')) { const k = crows.find(k => k.cz && k.cz.job === 'mob'); L.push({ k: 'mob', p: k.p, d: 17.5, w: 8 }); }
  czPOIs5(L);
}
function czLook2() {
  const SST = { graze: 'broute', walk: 'suit le troupeau', idle: 'regarde passer le temps', rest: 'dort, serré contre les autres', flee: 'détale !' }, WST = { drink: 'boit à la rivière', rest: 'somnole avec la meute', roam: 'suit la meute', hunt: 'chasse', feast: 'mange', howl: 'chante à la lune' };
  return [...Z2.flock.map(x => ({ k: 'sheep', p: x.p, t: x.lamb ? (x.st === 'rest' ? 'Un agneau dort contre sa mère' : 'Un agneau, tout neuf') : x.goal && x.st === 'walk' ? 'Ce mouton a une idée de pré. Les autres suivront peut-être' : x.al > 0 && x.gen > 0 ? 'Il n’a pas vu le loup : il a vu les autres courir' : `Un mouton ${SST[x.st] || 'broute'}` })), ...Z2.wolves.map(w => ({ k: 'wolf', p: w.p, t: Z2.pack && Z2.pack.st === 'hunt' && Z2.pack.ph === 'stalk' ? (Z2.pack.ring ? 'Les loups ont fermé le cercle' : 'Un loup s’approche, ventre au sol') : `Un loup ${WST[Z2.pack ? Z2.pack.st : 'rest']}` })), ...Z2.foxes.map(f => ({ k: 'fox', p: f.p, t: f.st === 'sleep' ? 'Un renard dort, roulé en boule' : f.st === 'pounce' ? (f.mouse ? 'Le renard plonge le museau dans l’herbe' : 'Un renard bondit sur une souris imaginaire') : f.st === 'listen' ? 'Le renard écoute, la tête penchée : un mulot ?' : f.st === 'stalk' ? 'Le renard avance à pas de velours' : 'Un renard, museau au vent' })),
    ...Z2.bears.map(b => ({ k: 'bear', p: b.p, t: b.ea ? b.raconterSaPeche() : b.st === 'sleep' ? (ECO.si === 3 ? 'Un ours hiberne. Chut.' : 'Un ours ronfle doucement') : b.st === 'stand' ? 'Un ours se dresse pour humer l’air' : 'Un ours flâne' })),
    ...Z2.frogs.map(f => ({ k: 'frog', p: f.p, t: f.chT > 1 ? 'Une rainette chante, puis laisse chanter l’autre' : 'Une grenouille, très sérieuse' })), ...Z2.ducks.flatMap(f => [{ k: f.kind, p: f.mom.p, t: f.kind === 'swan' ? 'Un cygne glisse sans effort' : f.mom.dip > 0 ? 'Une cane plonge la tête : on ne voit plus que sa queue' : 'Une cane et ses petits' }, ...f.kids.map(k => ({ k: f.kind, p: k.p, t: f.kind === 'swan' ? 'Son compagnon, jamais loin' : ECO.si <= 1 ? 'Un caneton suit le mouvement' : 'Un jeune canard' }))]),
    ...Z2.dolph.flatMap(p => p.m.map(d => ({ k: 'dolph', p: d.p, t: p.hunt ? 'Un dauphin charge le banc de sardines' : 'Un dauphin joue avec les vagues' }))), ...Z2.owls.map(o => ({ k: 'owl', p: o.p, t: o.st === 'swoop' ? 'La chouette fond sur un mulot, sans un bruit' : o.st === 'pounce' ? (o.got ? 'La chouette couvre sa proie de ses ailes' : 'Raté ! Le mulot a filé') : o.st === 'fly' ? (o.prey ? 'La chouette rapporte un mulot au perchoir' : 'Une chouette vole sans un bruit') : o.eat > 0 ? 'La chouette avale son mulot, tout rond' : o.hoot > 0 ? 'Hou… hou-hou-houuu : la chouette chante' : o.look ? 'La chouette fixe quelque chose dans l’herbe' : Horloge.faitNuit(o.p) ? 'Une chouette guette, la tête qui tourne' : 'Une chouette dort, les yeux fermés' })), ...Z2.bats.map(b => ({ k: 'bat', p: b.p, t: 'Une chauve-souris zigzague' })), ...Z2.bees.map(b => ({ k: 'bee', p: b.q || b.a, t: 'Une abeille butine' })), ...CZ.bf.map(b => ({ k: 'bf', p: b.p, t: b.land > 0 ? 'Un papillon se repose sur une fleur' : 'Un papillon vagabonde' })), ...czLook5(),
    ...crows.map(k => ({ k: 'crow', p: k.p, t: ({ ride: k.cz && k.cz.on ? 'Un corbeau voyage sur le dos d’un mouton' : 'Un corbeau vise un dos de mouton', forage: 'Un corbeau picore derrière le troupeau', scav: 'Un corbeau se sert dans les restes', wait: 'Un corbeau attend que les loups s’en aillent', mob: 'Un corbeau houspille un plus gros que lui', goTree: 'Un corbeau rentre à son arbre' })[k.cz && k.cz.job] || 'Un corbeau, l’œil vif' })),
    ...(Z2.eagle ? [{ k: 'eagle', p: Z2.eagle.p, t: ({ soar: 'Un aigle tourne en silence, très haut', dive: 'L’aigle pique !', carry: Z2.eagle.cargo === 'f' ? 'L’aigle emporte un poisson dans ses serres' : 'L’aigle emporte sa proie', eat: 'L’aigle mange, ailes déployées sur sa proie', perch: Z2.eagle.pr > 0 ? 'L’aigle se lisse les plumes' : 'L’aigle se repose et surveille son domaine', toPerch: 'L’aigle descend se poser', fish: 'L’aigle fond sur l’eau, serres en avant', steal: 'L’aigle fonce sur la loutre et son poisson', climb: 'L’aigle reprend de la hauteur', flee: 'L’aigle s’enfuit, poursuivi par les corbeaux', scav: 'L’aigle s’invite au festin', roost: 'L’aigle dort en haut d’un arbre' })[Z2.eagle.st] || 'Un aigle' }] : []),
    ...Z2.herons.map(h => ({ k: 'heron', p: h.p, t: h.st === 'fly' ? 'Un héron s’envole, cou replié' : h.sleep ? 'Un héron dort sur une patte' : h.st === 'strike' || h.st === 'swallow' ? 'Le héron harponne un poisson' : 'Un héron, immobile, guette' })),
    ...Z2.squirrels.map(q => ({ k: 'squirrel', p: q.p, t: q.chat > 0 ? 'Un écureuil peste du haut de son arbre' : q.st === 'ground' ? (q.dig > 0 ? (ECO.si === 2 ? 'Un écureuil enterre une noisette' : 'Un écureuil fouille la mousse') : 'Un écureuil furète') : q.st === 'top' ? 'Un écureuil, la queue en panache' : 'Un écureuil file le long du tronc' })),
    ...Z2.hogs.map(g => ({ k: 'hog', p: g.p, t: g.st === 'curl' ? 'Un hérisson s’est mis en boule' : g.st === 'sleep' ? 'Un hérisson dort sous les feuilles' : g.ant && g.near ? 'Un hérisson lèche les fourmis, une par une' : g.st === 'sniff' ? 'Un hérisson renifle un ver de terre' : 'Un hérisson trottine' }))];
}
POEMS.push(['fox', 'Un renard traverse la clairière, pressé d’aller nulle part.'], ['fox', 'Le renard bondit dans l’herbe. Il a raté. Il fait semblant que non.'], ['bear', 'Un ours se gratte le dos contre un arbre. Rien ne presse.'], ['bear', 'L’ours renifle le vent : il sent le miel, ou peut-être l’été.'],
  ['frog', 'Plouf. Une grenouille a changé d’avis.'], ['duck', 'Une cane passe, ses petits en file derrière elle.'], ['kids', 'Les canetons suivent leur mère, un, deux, trois, quatre.'], ['swan', 'Deux cygnes glissent sur le lac, sans se presser.'],
  ['dolph', 'Les dauphins sautent, juste parce que c’est possible.'], ['dolph', 'La mer rit : ce sont les dauphins.'], ['bat', 'Les chauves-souris dessinent des zigzags au crépuscule.'], ['owl', 'Une chouette traverse la nuit sans un bruit.'],
  ['bio', 'La nuit, la mer s’allume de petites étoiles bleues.'], ['glint', 'Le soleil éparpille des paillettes sur la mer.'], ['smoke', 'Une fumée monte des cheminées : quelqu’un a fait du feu.'],
  ['lamb', 'Un agneau est né. Il tient à peine sur ses pattes.'], ['lamb', 'Les agneaux sautent sur place, pour rien, pour la joie.'], ['sheep', 'Le troupeau broute, tête basse, sans penser à demain.'], ['sheep', 'Le meneur lève la tête : tout le troupeau le suit.'],
  ['wolf', 'La meute traverse la nuit, en file.'], ['howl', 'Les loups chantent. La lune écoute.'], ['hunt', 'La meute s’élance. Le troupeau fuit.'], ['feast', 'Ce soir, les loups mangeront. Ainsi tourne le monde.'], ['foxmeal', 'Le renard a attrapé un lapin. La nuit gardera le secret.'], ['newherd', 'Un nouveau troupeau descend des collines.'],
  ['chase', 'Le renard court après un lapin. Le lapin gagne, cette fois.'], ['chase', 'Un bond, une pirouette : le lapin a filé. Le renard fait mine de rien.'], ['bearfish', 'L’ours pêche. Il est très patient ; les poissons aussi.'], ['bearfish', 'Un poisson saute, la patte de l’ours le manque de peu.'],
  ['bee', 'Les abeilles bourdonnent de fleur en fleur.'], ['bee', 'Une abeille fait sa tournée, sans jamais se presser.'], ['fog', 'À l’aube, la brume dort encore dans les vallées.'], ['rainsea', 'La pluie dessine des ronds sur la mer.'], ['kids', 'Les canetons ont grandi : on les distingue à peine de leur mère.'],
  ['ride', 'Un corbeau voyage sur le dos d’un mouton. Le mouton fait comme si de rien n’était.'], ['ride', 'Un corbeau s’est trouvé une monture laineuse.'],
  ['scav', 'Les loups partis, les corbeaux se mettent à table.'], ['scav', 'Rien ne se perd : les corbeaux nettoient ce que la meute a laissé.'],
  ['mob', 'Trois corbeaux chassent l’aigle de leur ciel. Il fait semblant d’avoir eu une autre idée.'], ['mob', 'Les corbeaux crient sur l’aigle ; l’aigle s’en va, très digne.'], ['mobowl', 'Les corbeaux ont trouvé la chouette endormie. Elle n’apprécie pas.'],
  ['eaglecatch', 'L’aigle remonte, un lapin entre les serres. Ainsi tourne le monde.'], ['eaglefish', 'Un éclat d’eau, et l’aigle repart, un poisson dans les serres.'], ['steal', 'La loutre plonge, le poisson reste : l’aigle n’a pas de scrupules.'], ['stealmiss', 'La loutre a plongé avec son poisson. L’aigle fait semblant de passer par là.'], ['eaglemiss', 'L’aigle pique… et repart bredouille. Le lapin s’en souviendra.'],
  ['heron', 'Le héron attend longtemps, puis plus rien n’attend : un poisson de moins.'], ['heronfly', 'Le héron n’aime pas être dérangé. Il s’envole en grognant.'],
  ['squirrel', 'L’écureuil a filé en haut de son arbre et gronde le renard.'], ['drink', 'La harde descend boire. L’eau tremble un peu, puis se calme.'], ['drink', 'Tout le monde a soif à la même heure : la rivière est un rendez-vous.'], ['wolfdrink', 'Les loups boivent sans bruit, sous la lune.'],
  ['shelter', 'Il pleut : les bêtes se serrent sous l’arbre et attendent.'], ['shade', 'Il fait chaud. Sous l’arbre, l’ombre est une couverture fraîche.'], ['wallow', 'La laie se roule dans la flaque. Le bonheur, c’est la boue.'], ['bath', 'Un corbeau prend son bain dans une flaque et éclabousse tout le monde.'],
  ['scratch', 'L’ours se gratte le dos contre un arbre. Les feuilles applaudissent.'], ['drum', 'Toc toc toc : le pic vert frappe à la porte de l’arbre.'], ['otter', 'La loutre mange son poisson sur le ventre, en faisant la planche.'], ['slide', 'La loutre remonte la berge rien que pour la redescendre.'],
  ['lizard', 'Une ombre passe : le lézard file sous sa pierre.'], ['charge', 'La laie charge. Le renard se rappelle soudain un rendez-vous ailleurs.'], ['kneel', 'Le soir, les dromadaires plient les genoux et se couchent dans le sable tiède.'], ['hoot', 'Hou… hou-hou-houuu. La chouette signe la nuit.'], ['hoot', 'Dans le noir, une chouette demande : « qui, qui ? »'], ['duet', '« Hou-houuu ? » « Kiwitt ! » Les chouettes se parlent d’un arbre à l’autre.'],
  ['owlswoop', 'La chouette se laisse tomber de sa branche. Ses plumes ne font aucun bruit.'], ['owlhunt', 'Des ailes de velours, et le pré compte un mulot de moins.'], ['owlmiss', 'Raté : le mulot a entendu le silence.'], ['owleat', 'Sur sa branche, la chouette avale son mulot tout rond.'],
  ['foxmouse', 'Le renard écoute, bondit, plonge : il a mulot. Le mot existe.'], ['foxmiss', 'Le renard plonge le museau dans l’herbe… et le ressort, bredouille, plein de terre.'], ['hog', 'Le hérisson se roule en boule. Le renard renifle, se pique le nez, et s’en va.'], ['gulls', 'Les mouettes suivent les dauphins : là où ils sautent, il y a du poisson.']);
