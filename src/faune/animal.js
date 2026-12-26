/**
 * Une bête : un lieu sur la planète (p), un cap (h, ou head chez les plus anciennes), et ce qui l'occupe (st, t).
 * Chaque espèce en hérite et apporte ses propres gestes.
 */
class Animal {
  constructor(etat) { Object.assign(this, etat); }

  /** Le cap, tangent au sol. */
  versOu() { return this.h || this.head; }
  distanceA(lieu) { return angB(this.p, lieu); }

  /** Un pas droit devant : on avance, puis on redresse le cap sur la sphère. */
  avancer(vitesse, dt) {
    const cap = this.versOu();
    this.p.addScaledVector(cap, vitesse * dt).normalize();
    cap.addScaledVector(this.p, -this.p.dot(cap)).normalize();
  }

  /** Tourne sur place, d'un angle en radians. */
  tourner(angle) {
    const cap = this.versOu();
    _zt.crossVectors(this.p, cap);
    cap.multiplyScalar(Math.cos(angle)).addScaledVector(_zt, Math.sin(angle)).normalize();
  }

  /** Se tourne vers un lieu ; part = 1 pour y faire face tout de suite. */
  seTournerVers(lieu, part = 1) {
    _zt.copy(lieu).addScaledVector(this.p, -this.p.dot(lieu));
    if (_zt.lengthSq() <= 1e-12) return;
    const cap = this.versOu();
    cap.lerp(_zt.normalize(), part);
    cap.addScaledVector(this.p, -this.p.dot(cap)).normalize();
  }

  avancerDansLeTroupeau(dir, spd, dt, ok) { return stepToward(this, this.p.clone().multiplyScalar(Math.cos(.03)).addScaledVector(dir, Math.sin(.03)).normalize(), spd, dt, ok); }

  succomber() { if (this.alive !== undefined) this.alive = false; this.dead = true; const i = Z2.flock.indexOf(this); if (i >= 0) Z2.flock.splice(i, 1); }

  perchoirSurLeDos() { for (let i = 0; i < 10; i++) { const q = offsetDir(this.p, rnd(.055, .08) * Math.max(1, this.sc || 1), rnd(0, TAU), new V3()); if (H(q) > LAND && z2CrowFree(q)) return q; } return offsetDir(this.p, .07, rnd(0, TAU), new V3()); }

  vivreSaMarche(dt, spd) {
  const j = this.z3; if (!j) return false; if (j.k === 'duel') return this.croiserLesBois(j, dt); if (j.k === 'mare') return ET.bete(this, j, dt);
  if (!j.on) { this.st = 'walk'; if (stepToward(this, j.p, spd, dt, z3OkWalk) || this.done || (j.go = (j.go || 0) + dt) > 60) { this.done = false; j.on = 1; j.t = j.k === 'drink' ? rnd(8, 13) : 0; if (j.lead) { z2See(j.k, this.p); CZ.evenement(j.k, this.p); } } return true; }
  this.moving = 0;
  if (j.k === 'drink') { this.st = 'graze'; z2Head(this, j.w, 1); if (Math.random() < dt * .6) spawnPart(2, j.w.clone().multiplyScalar(EA.rayon(j.w)), j.w, 0, 0, 1.2, .1, '#fff'); if ((j.t -= dt) <= 0) { this.z3 = null; this.th3 = 0; this.st = this.kind ? 'walk' : 'idle'; this.t = 1; this.tg = null; } return true; }
  if (j.k === 'shelter') { this.st = 'stand'; if (!z3Rain(this.p) || isNight(this.p)) { this.z3 = null; this.st = this.kind ? 'walk' : 'idle'; this.t = 1; this.tg = null; } return true; }
  if (j.k === 'shade') { this.st = 'rest'; if (this.p.dot(sunDir) < (ECO.dry > .4 ? .6 : .72) || z3Rain(this.p)) { this.z3 = null; this.st = this.kind ? 'walk' : 'idle'; this.t = 1; this.tg = null; } return true; }
  return false;
}

  vieillirEtPartir() { return this.ag > this.life * .85; }

  tenirSaPlace(dt) { if (this.adieu > 0) { this.adieu -= dt; this.moving = 0; this.st = 'rest'; this.run = 0; this.tg = null; if (Math.random() < dt * 1.6) burst(0, this.p, ['#e0a03a', '#c8642a', '#9ac05a'], 1, .5, .8, 2.2, .05, -.12); if (this.adieu <= 0) this.seCoucher(); return true; }
  const v = this.veil; if (!v) return false; if (!v.on || this.al > 0 || this.run > 0 || isNight(this.p) || (v.t += dt) > 60) { this.veil = null; return false; } if (v.ok || this.p.dot(v.sp) > Math.cos(.01) || this.done || v.t > 22) { v.ok = 1; this.done = false; this.moving = 0; this.st = 'idle'; _ka.copy(v.a.p).addScaledVector(this.p, -this.p.dot(v.a.p)); if (_ka.lengthSq() > 1e-12) this.head.lerp(_ka.normalize(), Math.min(1, dt * 2)).normalize(); } else { this.st = 'walk'; stepToward(this, v.sp, .0085, dt, this.ok || okRun); } return true; }

  battreEnVol(dt) { if (this.st !== 'vole') return false; this.k = Math.min(1, this.k + dt / this.dur); _ia.copy(this.p); { const w = angB(this.f, this.to), s = Math.sin(w); if (w > .02 && s > .02) this.p.copy(this.f).multiplyScalar(Math.sin((1 - this.k) * w) / s).addScaledVector(this.to, Math.sin(this.k * w) / s).normalize(); else this.p.copy(this.f).lerp(this.to, this.k).normalize(); } _ib.copy(this.p).sub(_ia); _ib.addScaledVector(this.p, -this.p.dot(_ib)); if (_ib.lengthSq() > 1e-14) this.h.lerp(_ib.normalize(), Math.min(1, dt * 9)).normalize(); this.y = Math.max(lerp(this.y0, this.y1, this.k) + .55 * Math.sin(Math.PI * this.k), czGr(this.p) + .02); if (this.k >= 1) { this.st = this.nx; this.y = this.y1; this.t = rnd(6, 15); } return true; }

  hauteurDeSaBranche(on, a, rdt) { this.br = (this.br || 0) + ((on ? 1 : 0) - (this.br || 0)) * Math.min(1, (rdt || 0) * 3); if (this.br < .01) return this.p; _hdU.set(this.p.y, -this.p.x, .3); _hdU.addScaledVector(this.p, -_hdU.dot(this.p)).normalize(); _hdT.crossVectors(this.p, _hdU); return _hdP.copy(this.p).addScaledVector(_hdU, Math.cos(a) * .0125 * this.br).addScaledVector(_hdT, Math.sin(a) * .0125 * this.br).normalize(); }

  roulerParTerre() { return this.st === 'roule' ? (this.rs || 1) * TAU * (this.ro < .85 ? this.ro / .85 : 1) * (2 - Math.min(1, this.ro / .85)) : 0; }

  hauteurDeLaCulbute() { return this.st === 'roule' ? .2 * this.sc * (1 - Math.cos(this.roulerParTerre())) : 0; }

  faireUneCulbute() { this.st = 'roule'; this.ro = 0; this.rs = Math.random() < .5 ? 1 : -1; this.moving = 0; this.jump = 0; this.mouse = 0; }

  plongerLaTete(now) { if (!(this.dip > 0)) return 0; const u = 1 - this.dip / 1.4; return this.rt ? .55 * Math.sin(u * Math.PI) * Math.abs(Math.sin(u * 14)) : 1.5 * Math.sin(Math.PI * u) + .12 * Math.sin(now * 26); }

  porterLaNeige(y, k = 1) { const n = gnCapM.count; if (!(this.nb > .12) || n >= 26) return; _nM.copy(_zM).multiply(_nT.makeTranslation(0, y, -.01)).multiply(_nT.makeScale(k * (.55 + .45 * this.nb), this.nb * k, k * (.5 + .5 * this.nb))); gnCapM.setMatrixAt(n, _nM); gnCapM.count = n + 1; }

  prendreSonEnvol(p, y, w) { this.p0 = this.p.clone(); this.p1 = p.clone(); this.y0 = this.y; this.y1 = y; this.k = 0; this.d = clamp(angB(this.p, p) / .11, .45, 3); this.st = 'vole'; this.w = w; _t3.copy(p).sub(this.p).addScaledVector(this.p, -this.p.dot(_t3)); if (_t3.lengthSq() > 1e-10) this.h.copy(_t3.normalize()); }

  suivreSonEnvol(dt) { this.k += dt / this.d; const k = Math.min(1, this.k), s = ss3(k); this.p.copy(this.p0).lerp(this.p1, s).normalize(); const g = czGr(this.p); this.y = this.y0 + (this.y1 - this.y0) * s + Math.sin(Math.PI * k) * (.12 + .16 * Math.min(1.5, this.d)); this.h.addScaledVector(this.p, -this.p.dot(this.h)).normalize(); if (this.k >= 1) { this.y = this.y1; this.st = this.w; return true; } return false; }

  planer(q, y, dt) { _o4.copy(q).sub(this.p); _o4.addScaledVector(q, -q.dot(_o4)); const d = _o4.length(); if (d > 1e-6) this.h.lerp(_o4.multiplyScalar(1 / d), Math.min(1, dt * 6)).addScaledVector(q, -q.dot(this.h)).normalize(); this.v = (y - this.y) / Math.max(dt, .001); this.p.copy(q); this.y = y; }

  /* le pas : la phase avance avec le chemin parcouru, pour que la patte posée reste où elle est. m.am : l'ampleur, courte quand on flâne, longue quand on file */
  poserLesPattes(leg, rdt, a0 = .22, a1 = .72) { const q = this.pq || (this.pq = this.vp.clone()); let d = q.distanceTo(this.vp) * R; q.copy(this.vp); if (d > .5 || !(rdt > 0)) d = 0; const vi = this.vi = (this.vi || 0) + ((rdt > 0 ? d / rdt : 0) - (this.vi || 0)) * Math.min(1, rdt * 6); this.am = (this.am || a0) + (clamp(.17 + vi / leg * .17, a0, a1) - (this.am || a0)) * Math.min(1, rdt * 5); return Math.min(rdt * 34, d * TAU / (4 * leg * Math.sin(this.am))); }

  suivreEnDouceur(k) { if (this.vp.dot(this.p) < .9994) this.vp.copy(this.p); else gsVp(this.vp, this.p, k, this); }

  monterSurLaGlace(out, seal) { const b = this.b, a = this.i * TAU / 5 + .5, r = (seal ? .021 : .0235) * b.s * Math.cbrt(Math.max(.01, b.k)); return offsetDir(b.p, r, a, out); }

  /* les derniers centimètres : un pas de côté, sans hâte */
  seBlottir(p, dt, ok) { const a = angB(this.p, p); if (a < .0006) return 1; if (!ok(p)) return 1; _caB.copy(this.p).lerp(p, Math.min(1, Math.min(.011 * dt, a) / a)).normalize(); this.head.addScaledVector(_caB, -this.head.dot(_caB)).normalize(); this.p.copy(_caB); return a < .002; }

  /* le flanc contre un tronc */
  sAppuyerALArbre() { return nearestIn(trees.filter(t => !t.dead && t.amt >= 1 && t.p.dot(this.p) > Math.cos(.17)), this.p, .17, () => true); }

  marcherVers(c, q, v, dt) { const a = angB(this.p, q); if (a < .0012) return true; const h = cxTete(this), D = new V3().copy(q).addScaledVector(this.p, -q.dot(this.p)).normalize(), S = new V3().crossVectors(this.p, D), P = new V3(); let ok = 0; for (const w of [0, .7 * c.s, -.7 * c.s, 1.4 * c.s, -1.4 * c.s]) { _cxB.copy(D).multiplyScalar(Math.cos(w)).addScaledVector(S, Math.sin(w)); P.copy(this.p).addScaledVector(_cxB, Math.min(.012, a)).normalize(); if (!cxPris(this, c, P)) { ok = 1; break; } } if (!ok) { c.mur = 1; return true; }
  D.copy(_cxB); const u = h.dot(D); cxTour(this, D, dt * 3.2); if (u < .2 && a > .004) return false; this.p.addScaledVector(D, Math.min(a, v * dt * Math.max(.35, u))).normalize(); h.addScaledVector(this.p, -h.dot(this.p)).normalize(); this.moving = 1; return a < .003; }

  regarderVers(o) { _cxA.copy(o.vp || o.p).addScaledVector(this.p, -(o.vp || o.p).dot(this.p)).normalize(); const h = cxTete(this); return clamp(Math.atan2(_cxA.dot(_cxB.crossVectors(this.p, h)), _cxA.dot(h)), -1.2, 1.2); }

  /* la pose, par-dessus ce que l'espèce sait déjà faire */
  orienterLeCorps(o) { const q = this.cax.q; if (q.rl) _roul += q.rl; if (q.pi) _tilt += q.pi; return Object.assign({}, o, { hd: .1 + (q.hd || 0), ny: q.ny, co: q.co ? 1 : 0, ga: q.g ? 1 : 0, ta: 0, up: 0, br: 0, gr: 0 }); }

  /* ce que fait le grand, maintenant : la leçon change avec lui */
  teinterLePetit() { if (this.cax && this.cax.ph) return this.cax.k === 'frotte' ? 'frotte' : this.cax.k === 'contemple' || this.cax.k === 'guette' ? 'regarde' : this.cax.k === 'repos' ? 'couche' : 'broute'; if (this.cra && this.cra.ph) return this.cra.k === 'guette' || this.cra.k === 'contemple' ? 'regarde' : 'broute'; return this.but === 'guet' ? 'regarde' : 'broute'; }

  /* le pas des vieux ; devant le danger on retrouve ses jambes */
  pasDuVieux(v) { return this.vag > 0 && !(this.al > 0) && !(this.run > 0) && this.st !== 'flee' && v < .024 ? v * (1 - .34 * this.vag) : v; }

  sEndormir() { return this.adieu || this.veil || this.duel || this.broute; }

  direSonAge(b) { VAG.noterVu('vgpasse', this); if (this.me && b.me) ME.noter('👑', `${this.me.n} a laissé sa place à ${b.me.n}. Personne n’a rien dit, tout le monde a compris`, this.me); burst(0, this.p, ['#ffe9a0', '#fff6dc'], 9, .4, 1, 1.4, .02, -.1); }

  marcherSurLIle(tg, v, dt) { const d = angB(this.p, tg); _is1.copy(tg).addScaledVector(this.p, -tg.dot(this.p)); if (_is1.lengthSq() > 1e-12) this.h.lerp(_is1.normalize(), Math.min(1, dt * 5)).addScaledVector(this.p, -this.h.dot(this.p)).normalize(); if (d < Math.max(.0008, v * dt)) return true; this.p.addScaledVector(_is1, v * dt).normalize(); this.v = 1; return false; }

  avoirSoif() { return 1 + Math.max(0, -(this.t || 0) - 5) / 7; }

  /* suivre comme un corps qui a un poids : on accélère, on ralentit, on ne saute pas */
  retenirSonElan(w, dt) { const p = this.p; if (!this.vp || this.vp.dot(p) < .9992) { this.vp = p.clone(); this.vl = new V3(); return this.vp; } if (!(dt > 0)) return this.vp; if (!this.vl) this.vl = new V3(); const n = Math.max(1, Math.ceil(dt * w / .5)), h = dt / n; for (let i = 0; i < n; i++) { _gn1.copy(p).sub(this.vp).multiplyScalar(w * w).addScaledVector(this.vl, -2 * w); this.vl.addScaledVector(_gn1, h); this.vp.addScaledVector(this.vl, h); } this.vp.normalize(); this.vl.addScaledVector(this.vp, -this.vl.dot(this.vp)); return this.vp; }

  placeAutourDeLui() { const n = CAR.on && caNom(this); return n ? CRV[n][3] : 1; }

  ecarterLesAutres(o, m, k, eau) { _cvA.copy(this.p).sub(o); _cvA.addScaledVector(this.p, -this.p.dot(_cvA)); let l = _cvA.length(); if (l < 1e-5) { _cvA.copy(tgFixe(this.p)); l = 1; } _cvA.multiplyScalar(Math.min(m, .0011) * k / l).add(this.p).normalize(); if (H(_cvA) > LAND) this.p.copy(_cvA); }

  /* le corps, vu de l'image : se dresser, bondir, glisser, culbuter */
  poserLeCorps(r, rdt, leg) { const w = this.cra && this.cra.k === 'debout' && this.cra.db ? 1 : 0; if (w || r.db > .01) { r.db = (r.db || 0) + (w - (r.db || 0)) * Math.min(1, rdt * 2.6); _tilt -= .92 * r.db; } if (gxPlus) gxPlus(this, r, rdt, leg); }
}
