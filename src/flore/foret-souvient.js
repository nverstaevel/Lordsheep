/* ================= v129 : la forêt qui se souvient =================
   Une clairière, ouverte un soir de grand vent, se referme année après année : l'herbe, les épilobes, les ronces, les bouleaux, puis les chênes ; et un jour, tout recommence.
   Son âge vit dans la mémoire de la planète. Touchez la souche : elle se souvient, et devine la suite. */
class ForetQuiSeSouvient extends Systeme {
  on = 0;
  c = null;
  e = null;
  f = null;
  L = null;
  a = 0;
  film = null;
  ch = 0;
  feu = 0;
  st = {};
  vt = 0;
  O = null;
  ph = 0;

  constructor() { super('FOM'); }

  recommencer() { Object.assign(this, { on: 0, c: null, L: null, film: null, ch: 0, feu: 0, st: {}, vt: 0, O: null, es: 0, vs: -1, vu: {} }); for (const m of foAll) m.count = 0; foLeg(''); }

  vivre(dt) { if (!ME.on || !ME.m || MT.play || !NT.on || !LKD.ap || !TLG.ap) return; if (!this.on) { if (!this.es) this.initialiser(); return; } if (this.film) { this.film.t += dt; if (this.film.t > this.film.d + 2) { this.film = null; foLeg(''); burst(0, this.c, ['#fff4c8', '#ffffff'], 14, .5, .9, 1.4, .03, .4); } }
  const a = this.vieillir(), pr = this.c.dot(CZ.vc) > .985 && camS.d < 17;
  if (this.ch > 0) { const t0 = this.ch; this.ch += dt; if (t0 < 1.4 && this.ch >= 1.4) { czSfx('crac', this.c); burst(0, this.c, this.feu ? ['#ff8a2e', '#ffd23f', '#5a4a44'] : ['#8cb04a', '#c8a878', '#e8dcc0'], 22, 1.1, 1.4, 1.5, .05, 1.2); } if (this.feu && this.ch < 14 && Math.random() < dt * 9) burst(0, this.pointEn(rnd(0, .05), rnd(0, TAU), _foA).clone(), Math.random() < .5 ? ['#ff8a2e', '#ffd23f'] : ['#8a8480', '#b0aaa4'], 2, .2, 1.4, 1.6, .035, -.5);
    if (this.ch > (this.feu ? 14 : 3.4)) { const m = ME.m; this.ch = 0; m.clair.t = +foAn().toFixed(3); m.clair.n = (m.clair.n || 1) + 1; m.clair.feu = this.feu; ME.sale = 1; this.vs = -1; ME.noter(this.feu ? '🔥' : '🌬️', this.feu ? 'La foudre a rouvert la vieille clairière. La vie y reviendra par le début.' : 'Le grand vent a rouvert la vieille clairière. La vie y reviendra par le début.'); this.noter('forecommence', this.c); } return; }
  /* un vieux bois finit toujours par s'ouvrir, un jour de grand vent */
  if (!this.film && a > 13.5) { const or = storms.some(s => s.raining && s.p.dot(this.c) > Math.cos(.3)); if (Math.random() < dt * (or ? .02 : a > 18 ? .004 : 0)) this.tomber(or && Math.random() < .4); }
  const s = foStade(a); if (s !== this.vs) { if (this.film) foLeg(`${Math.floor(a) < 1 ? 'La première année' : 'Après ' + Math.floor(a) + ' an' + (a >= 2 ? 's' : '')}. ${FOS[s][2]}.`); if (this.vs >= 0 || pr) { this.vs = s; if (pr && !this.film && !this.vu[s]) { this.vu[s] = 1; this.noter(FOP[s], this.c); } } }
  /* le rouge-gorge chante toujours du plus haut : la souche, puis la ronce, le bouleau, le chêne */
  this.ct = (this.ct || 3) - dt; if (this.ct <= 0) { this.ct = rnd(9, 18); if (pr && !isNight(this.c)) { this.chan = 2.4; vxDit('merle', this.c, '', .5); this.noter('forouge', this.c); } } if (this.chan > 0) this.chan -= dt; }

  dessiner(rdt, now) { for (const m of foAll) m.count = 0; if (this.on && !MT.play && this.c.dot(CZ.vc) > .55 && camS.d < 27) { const L = this.L, a = this.vieillir(), si = ECO.si, f = ECO.f, W = WIND, det = camS.d < 19, tb = this.ch > 0 ? foD(.3, 2.6, this.ch) : 0, brule = this.feu && this.ch > 0 ? foD(2, 9, this.ch) : 0, neige = ECO.snow;
    const po = (o, s, w = 1, y = 0, sy) => { if (cfHid(o.p)) return 0; const v = W * w; czBasis(o.p, o.h, czGr(o.p) + y, s, .05 * v * Math.sin(now * 1.4 + o.p.x * 40), .05 * v * Math.cos(now * 1.1 + o.p.z * 40), 0, sy); return 1; };
    /* un arbre qui tombe : il penche autour de son pied, puis s'efface dans l'herbe */
    const chute = (o, k) => { if (k <= 0) return; _foB.copy(o.dv || this.vent || this.e).addScaledVector(o.p, -o.p.dot(o.dv || this.vent || this.e)).normalize(); _foA.crossVectors(o.p, _foB).normalize(); const y = o.p.clone().multiplyScalar(czGr(o.p)); _foM.makeTranslation(-y.x, -y.y, -y.z); _foN.makeRotationAxis(_foA, 1.5 * k * k); _foN.multiply(_foM); _foM.makeTranslation(y.x, y.y, y.z).multiply(_foN); _zM.premultiply(_foM); };
    const prin = si === 0 ? foD(.12, .6, f) : si === 1 ? 1 : si === 2 ? 1 - foD(.55, .95, f) : 0, aut = si === 2 ? foD(.05, .5, f) : 0;
    /* les chênes, puis les bouleaux */
    for (const o of L.ch) { const k = foD(o.n, o.m, a); if (k < .02 || !po(o, o.s * 1.45 * k * (a < o.m - 3 ? 1 : 1), .5)) continue; chute(o, tb); svPose(foChB, _zM, _foK.set('#ffffff').lerp(_foK2.set('#3a302c'), brule)); const fe = Math.max(prin, .02) * (1 - brule); if (fe > .05) { _zM.scale(_foA.set(.55 + .45 * fe, .7 + .3 * fe, .55 + .45 * fe)); _foK.set(si === 0 ? '#b4d870' : '#5f9c40').lerp(_foK2.set('#c8782e'), aut); svPose(foChF, _zM, _foK); } }
    for (const o of L.bo) { const k = foD(o.n, o.m, a), v = foD(o.f, o.f + .5, a), d = foD(o.f + .8, o.f + 2.6, a); if (k < .02 || d > .98 || !po(o, o.s * 1.5 * k, 1, -.05 * d, 1 - .3 * d)) continue; if (!o.dv) o.dv = randTangent(o.p); if (v > 0) { const s = this.vent; chute(o, v); } else if (tb) { const s = o.dv; o.dv = this.vent; chute(o, tb); o.dv = s; } svPose(foBoB, _zM, _foK.set('#ffffff').lerp(_foK2.set('#3a302c'), brule).lerp(_foK2.set('#8a8a5a'), d)); const fe = prin * (1 - v) * (1 - brule); if (fe > .05) { _zM.scale(_foA.set(.6 + .4 * fe, .85 + .15 * fe, .6 + .4 * fe)); svPose(foBoF, _zM, _foK.set(si === 0 ? '#cfe884' : '#8cc45a').lerp(_foK2.set('#ffcf3a'), aut)); } }
    /* ronces, puis sous-bois */
    const omb = foD(7, 12, a); for (const o of L.ro) { const k = foD(o.n, o.m, a) * (1 - .62 * omb); if (k < .03 || !po(o, o.s * 1.5 * k, .4)) continue; svPose(foRon, _zM, _foK.set(si === 0 ? '#8cc050' : si === 3 ? '#8a7a5a' : '#5a8c3a').lerp(_foK2.set('#b0563a'), aut * .7).lerp(_foK2.set('#eef4fa'), neige * .6)); if (det && k > .5 && (si === 1 && f > .5 || si === 2 && f < .6)) svPose(foMur, _zM); }
    for (const o of L.S) { const m = foD(1, 7, a), d = o === L.S[0] ? 0 : foD(7, 11, a); if (d > .97 || !po(o, o.s, 0, -.05 * d, 1 - .3 * d)) continue; svPose(foSou, _zM, _foK.set('#ffffff').lerp(_foK2.set(ME.m.clair.feu && a < 3 && !this.film ? '#5a4a44' : '#a8a890'), ME.m.clair.feu && a < 3 ? .8 : m * .6)); if (m > .1) { _zM.scale(_foA.set(.5 + .5 * m, m, .5 + .5 * m)); svPose(foMou, _zM); } }
    for (const o of L.T) { const d = foD(3.5, 8, a), n = foD(0, .05, a); if (tb < .9 && this.ch > 0) continue; if (d > .97 || !po(o, o.s * 1.15, 0, -.06 * d, 1 - .55 * d)) continue; svPose(foTro, _zM, _foK.set('#ffffff').lerp(_foK2.set(ME.m.clair.feu && a < 3 ? '#4a403c' : '#93a070'), ME.m.clair.feu && a < 3 ? .85 : foD(.8, 5, a) * .75)); if (a > 2.4 && foMou.count < 6 && d < .7) { _zM.scale(_foA.set(.8, .9, 1.7)); svPose(foMou, _zM); } }
    if (det) { const hv = si === 3 ? .55 : 1; for (const o of L.he) { const k = foD(.03 + .008 * o.i, .6 + .008 * o.i, a) * (1 - .55 * omb) * hv; if (k < .05 || !po(o, o.s * 1.25 * k, 2.6)) continue; svPose(foHer, _zM, _foK.set(si === 0 ? '#9cd65a' : si === 1 ? '#8cbc4a' : '#c8a850').lerp(_foK2.set('#e8eef4'), neige * .7)); }
      for (const o of L.ep) { const k = foD(.15 + .015 * o.i, .75 + .015 * o.i, a) * (1 - foD(2.6 + .06 * o.i, 3.6 + .06 * o.i, a)), p = si === 0 ? foD(.2, .9, f) : si === 1 ? 1 : si === 2 ? 1 - foD(.3, .8, f) : 0, kk = k * p; if (kk < .05 || !po(o, o.s * 1.5 * kk, 1.6)) continue; svPose(foEpi, _zM); const fl = si === 0 ? foD(.6, .95, f) : si === 1 ? 1 : 1 - foD(.05, .3, f); if (fl > .1) { svPose(foFle, _zM, _foK.set(o.i % 3 ? '#e05aa8' : '#f08cc4')); } if (si === 2 && Math.random() < rdt * .12) burst(0, o.p, ['#ffffff'], 1, .5, .5, 3.4, .014, -.12); }
      for (const o of L.fo) { const k = foD(4 + .2 * o.i, 6 + .2 * o.i, a) * (si === 3 ? .3 : 1); if (k < .05 || !po(o, o.s * 1.35 * k, .8)) continue; svPose(foFou, _zM, _foK.set(si === 0 ? '#9cd45a' : '#6aa844').lerp(_foK2.set('#c07a34'), Math.max(aut, si === 3 ? 1 : 0))); }
      if (si === 0) for (const o of L.ja) { const k = foD(8, 10.5, a) * foD(.15, .5, f) * (1 - foD(.92, 1, f)); if (k > .05 && po(o, o.s * 1.5 * k, 1)) svPose(foJac, _zM); }
      if (!isNight(this.c) && !this.ch) { const [p, y] = this.percher(a), k = this.pv ? 1 : 0; this.pp = this.pp || p.clone(); this.py = this.py ?? y; const mv = Math.min(1, rdt * 2.4); this.pp.lerp(p, mv).normalize(); this.py += (y - this.py) * mv; const ch = this.chan > 0; czBasis(this.pp, this.f, czGr(p) + this.py + (Math.abs(y - this.py) > .02 ? .04 : 0), 1.45, ch ? -.32 + .08 * Math.sin(now * 24) : -.05, .05 * Math.sin(now * .7), czPal(now * .3) % 6.28 * .15); svPose(foRou, _zM); if (ch && Math.random() < rdt * 5) spawnPart(2, this.pp.clone().multiplyScalar(czGr(p) + this.py + .1), this.pp, 0, .2, .7, .035, '#fff6d0'); } } }
  for (const m of foAll) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }

  toucher(p) { if (this.on && camS.d < 17.5 && angB(this.c, p) < .013) this.filmFo(); }

  raconter(L) { if (!this.on || camS.d > 18 || this.c.dot(CZ.vc) < .97) return; const s = foStade(this.va ?? 0); L.push({ k: 'clairiere', p: this.c, o: this, t: this.film ? 'La souche se souvient' : FOS[s][2] + '. Touchez la souche, elle se souvient' }); if (this.pp) L.push({ k: 'rougegorge', p: this.pp, o: this.pp, t: 'Le rouge-gorge chante toujours du plus haut. Pour l’instant, c’est ' + (this.va > 8 ? 'un chêne' : this.va > 3 ? 'un bouleau' : this.va > 1.7 ? 'une ronce' : 'une souche') }); }

  signaler(L) { if (this.on) L.push({ k: 'clairiere', p: this.c, d: 13.7, w: this.ch ? 30 : 4 }); }

  compterVies(a) { if (this.on && this.c.dot(CZ.vc) > .4) a('clairiere', this.c, this.ch ? 20 : 5, this); }

  encombrer(O, vc, cv) { if (!this.on || this.c.dot(vc) < cv - .1) return; const a = this.a, L = this.L; O.push({ p: this.c, r: .0075, k: 'c', o: L.S[0] }); for (const o of L.ch) if (a > o.n + 2) O.push({ p: o.p, r: .008, k: 't', o }); for (const o of L.bo) if (a > o.n + 1 && a < o.f) O.push({ p: o.p, r: .004, k: 't', o }); if (a < 6) for (const o of L.T) O.push({ p: o.p, r: .011, k: 'c', o }); }

  noter(k, p) { this.st[k] = (this.st[k] || 0) + 1; CZ.evenement(k, p); z2See(k, p); }

  pointEn(r, a, o = new V3()) { return o.copy(this.c).addScaledVector(this.e, r * Math.cos(a)).addScaledVector(this.f, r * Math.sin(a)).normalize(); }

  peupler() { const g = meGraine(4711 + (ME.m.no || 0)), R1 = (a, b) => a + (b - a) * g(), P = (n, r0, r1, m, ec, dej = []) => { const L = []; for (let i = 0; i < n; i++) for (let k = 0; k < 40; k++) { const r = Math.sqrt(R1(r0 * r0, r1 * r1)), p = this.pointEn(r, R1(0, TAU)); if (k < 34 && (L.some(o => angB(o.p, p) < ec) || dej.some(o => angB(o.p, p) < (o.ec || ec)))) continue; if (H(p) < .012) continue; L.push({ p, h: randTangent(p), s: R1(m[0], m[1]), ph: g() * 9, i }); break; } return L; };
  const S = [{ p: this.c.clone(), h: randTangent(this.c), s: 1.25, ec: .012 }, { p: this.pointEn(.041, 2.2), h: randTangent(this.c), s: .85, ec: .012 }, { p: this.pointEn(.045, 4.6), h: randTangent(this.c), s: .95, ec: .012 }], ch = Array.from({ length: FON.ch }, (_, i) => { const p = this.pointEn(R1(.032, .05), i * TAU / FON.ch + .5); return { p, h: randTangent(p), s: R1(1.25, 1.6), n: 3.4 + i * .55, m: 11 + i * .5, ec: .015, i }; }), T = [.9, 2.7, 4.1, 5.5].map((a, i) => { const p = this.pointEn(.026 + .008 * (i % 2), a); return { p, h: _foA.copy(p).sub(S[i % 3].p).addScaledVector(p, -p.dot(_foA)).normalize().clone(), s: R1(.9, 1.2), ec: .014, i }; });
  const bo = P(FON.bo, .016, .058, [1.1, 1.45], .014, [...S, ...ch]).map((o, i) => ({ ...o, n: 1.5 + i * .22, m: 5 + i * .15, f: 10.5 + i * .55 }));
  this.L = { S, T, ch, bo, ro: P(FON.ro, .012, .06, [.85, 1.35], .015, [...S, ...ch]).map((o, i) => ({ ...o, n: .7 + i * .1, m: 2.4 + i * .1 })), he: P(FON.he, .006, .066, [.8, 1.5], .0055), ep: P(FON.ep, .01, .058, [.85, 1.3], .0065, S), fo: P(FON.fo, .014, .062, [.8, 1.3], .01, S), ja: P(FON.ja, .008, .06, [.9, 1.4], .006, S) }; }

  initialiser() { this.es = 1; const m = ME.m; let c = m.clair && Array.isArray(m.clair.p) && tlV(m.clair.p); if (c && !foBon(c) && !okDeer(c)) c = null; if (!c) { c = foLieu(); if (!c) return; m.clair = { p: tl3(c), t: +(foAn() - 1.2).toFixed(3), n: 1 }; ME.sale = 1; } this.c = c; this.e = randTangent(c); this.e.set(c.y, -c.x, .2).addScaledVector(c, -c.dot(this.e.set(c.y, -c.x, .2))).normalize(); this.f = new V3().crossVectors(c, this.e).normalize(); this.peupler(); this.on = 1; this.vieillir(); }

  vieillir() { this.a = Math.max(0, foAn() - ME.m.clair.t); if (this.film) { const x = this.film.t / this.film.d; this.va = x < .9 ? 16 * Math.pow(x / .9, 1.15) : 16; } else this.va = this.a; return this.va; }

  /* le grand vent, ou la foudre : tout s'ouvre, tout recommence */
  tomber(feu) { if (this.ch > 0 || this.film) return; this.ch = .01; this.feu = feu ? 1 : 0; this.vent = WX.vitesse(this.c, new V3()); if (this.vent.lengthSq() < 1e-8) this.vent.copy(this.e); this.vent.addScaledVector(this.c, -this.c.dot(this.vent)).normalize(); czSfx('crac', this.c); }

  percher(a) { const L = this.L, c = L.ch[0], b = L.bo[1 % L.bo.length], r = L.ro[0]; if (a > 8) { const k = foD(c.n, c.m, a); if (k > .3) return [c.p, .69 * c.s * 1.45 * k]; } if (a > 3) return [b.p, .67 * b.s * 1.5 * foD(b.n, b.m, a)]; if (a > 1.7) return [r.p, .085 * r.s * 1.5 * foD(r.n, r.m, a)]; return [L.S[0].p, .078]; }

  filmFo() { if (this.film || this.ch) return; this.film = { t: 0, d: 24 }; this.vs = -1; this.a0 = this.a; this.vieillir(); this.vs = -2; czSfx('soin', this.c); this.noter('fosouche', this.c); }
}
const FOM = new ForetQuiSeSouvient();
const FON = MOBILE ? { he: 34, ep: 18, ro: 7, bo: 6, ch: 4, fo: 9, ja: 14 } : { he: 60, ep: 30, ro: 10, bo: 8, ch: 5, fo: 14, ja: 26 };
const _foA = new V3(), _foB = new V3(), _foK = new THREE.Color(), _foK2 = new THREE.Color(), _foM = new THREE.Matrix4(), _foN = new THREE.Matrix4();
const foAn = () => ME.m.an + (ECO.si + ECO.f) / 4, foD = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
/* ---------- ceux qui se succèdent ---------- */
const foHer = z3IM(merge(Array.from({ length: 8 }, (_, i) => { const a = i * 2.4, l = .08 + .016 * (i % 4); return mgSeg(ntV(Math.cos(a) * .008, 0, Math.sin(a) * .008), ntV(Math.cos(a) * .042, l, Math.sin(a) * .042), .0052, .0008, ['#ffffff', '#e4e4e4', '#d0d0d0'][i % 3]); })), FON.he, .0022);
const foEpi = z3IM(merge([mgSeg(ntV(0, 0, 0), ntV(.004, .21, 0), .0034, .0018, '#8a5a4a'), ...Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, y = .03 + i * .011; return mgSeg(ntV(0, y, 0), ntV(Math.cos(a) * .034, y + .012, Math.sin(a) * .034), .004, .0008, '#6aa04a'); })]), FON.ep, .0018), foFle = z3IM(merge(Array.from({ length: 17 }, (_, i) => { const a = i * 2.4, y = .125 + i * .0062, r = .017 * (1 - i / 22); return [sph(.0088 * (1 - i / 26), 6, 4), ['#ffffff', '#f0f0f0', '#e0e0e0'][i % 3], M9(Math.cos(a) * r + .003, y, Math.sin(a) * r)]; })), FON.ep, .0015);
const foRon = z3IM(merge([...Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = .02 + .013 * (i % 4); return [sph(.042 - .003 * (i % 3), 7, 5), ['#ffffff', '#e8e8e8', '#d2d2d2'][i % 3], M9(Math.cos(a) * r * 1.35, .03 + .011 * (i % 4), Math.sin(a) * r * 1.35, 1, .82, 1)]; })]), FON.ro, .004), foMur = z3IM(merge(Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = .05 + .018 * (i % 3); return [sph(.0062, 6, 4), i % 4 ? '#3a1f4a' : '#c0304a', M9(Math.cos(a) * r, .048 + .012 * (i % 3), Math.sin(a) * r)]; })), FON.ro, .001);
const foBoB = z3IM(merge(NTA.bouleau.b.geometry.userData.parts), FON.bo, .006), foBoF = z3IM(merge(NTA.bouleau.f.geometry.userData.parts), FON.bo, .007);
const foChB = z3IM(merge([mgSeg(ntV(0, -.02, 0), ntV(.008, .16, 0), .062, .043, '#7a5a40'), mgSeg(ntV(.008, .15, 0), ntV(0, .34, .006), .044, .028, '#84644a'), ...[0, 1, 2, 3, 4].map(i => { const a = i * 1.257 + .3; return mgSeg(ntV(.003, .2 + .03 * i, 0), ntV(Math.cos(a) * .17, .4 + .03 * (i % 3), Math.sin(a) * .17), .02, .009, '#7f6046'); }), ...[0, 1, 2, 3].map(i => { const a = i * 1.57 + .5; return mgSeg(ntV(Math.cos(a) * .03, .03, Math.sin(a) * .03), ntV(Math.cos(a) * .092, -.012, Math.sin(a) * .092), .02, .008, '#705238'); })]), FON.ch, .009), foChF = z3IM(merge([ntFe(0, .56, 0, .165, .8, 0), ...Array.from({ length: 6 }, (_, i) => { const a = i * 1.047; return ntFe(Math.cos(a) * .16, .44 + .03 * (i % 2), Math.sin(a) * .16, .118, .84, i); }), ...Array.from({ length: 4 }, (_, i) => { const a = i * 1.571 + .4; return ntFe(Math.cos(a) * .105, .59, Math.sin(a) * .105, .1, .85, i + 1); })]), FON.ch, .01);
const foFou = z3IM(merge(Array.from({ length: 7 }, (_, i) => { const a = i * .898; return [mgSeg(ntV(0, .004, 0), ntV(Math.cos(a) * .045, .055, Math.sin(a) * .045), .0055, .0105, '#ffffff'), mgSeg(ntV(Math.cos(a) * .045, .055, Math.sin(a) * .045), ntV(Math.cos(a) * .088, .046, Math.sin(a) * .088), .0105, .001, '#e4e4e4')]; }).flat()), FON.fo, .002), foJac = z3IM(merge([mgSeg(ntV(0, 0, 0), ntV(.006, .06, 0), .0022, .0014, '#6aa04a'), mgSeg(ntV(.006, .06, 0), ntV(.02, .068, 0), .0014, .001, '#6aa04a'), ...[0, 1, 2, 3, 4].map(i => [cone(.0058, .012, 6), i % 2 ? '#6a72e0' : '#8088f0', M9(.004 + i * .0042, .046 + .005 * i - (i > 3 ? .008 : 0), (i % 2 ? 1 : -1) * .006)])]), FON.ja, .0012);
const foSou = z3IM(merge([[cyl(.05, .066, .06, 10), '#6b5038', M9(0, .024, 0)], [cyl(.046, .046, .004, 14), '#e2c08a', M9(0, .055, 0)], [cyl(.034, .034, .004, 14), '#c89a62', M9(.002, .0565, 0)], [cyl(.029, .029, .004, 14), '#e2c08a', M9(.002, .058, 0)], [cyl(.016, .016, .004, 12), '#c89a62', M9(.003, .0595, 0)], [cyl(.011, .011, .004, 12), '#e8cc9a', M9(.003, .061, 0)], ...[0, 1, 2, 3, 4].map(i => { const a = i * 1.257; return mgSeg(ntV(Math.cos(a) * .045, .012, Math.sin(a) * .045), ntV(Math.cos(a) * .098, -.006, Math.sin(a) * .098), .017, .007, '#6b5038'); })]), 3, .004), foMou = z3IM(merge([[sph(.05, 9, 6), '#6f9a3e', M9(0, .042, 0, 1.08, .42, 1.08)], [sph(.03, 7, 5), '#86b04c', M9(.03, .05, .02, 1, .4, 1)]]), 6, .002);
const foTro = z3IM(merge([[cyl(.032, .046, .5, 9), '#7a5f46', M9(0, .036, 0, 1, 1, 1, Math.PI / 2)], [cyl(.031, .031, .006, 10), '#dcb882', M9(0, .036, .25, 1, 1, 1, Math.PI / 2)], mgSeg(ntV(0, .05, -.02), ntV(.07, .11, -.07), .014, .006, '#6b5038'), mgSeg(ntV(0, .05, .1), ntV(-.06, .09, .06), .011, .005, '#6b5038'), ...[0, 1, 2, 3].map(i => { const a = i * 1.57 + .5; return mgSeg(ntV(0, .036, -.24), ntV(Math.cos(a) * .08, .036 + Math.sin(a) * .08, -.29), .015, .005, '#5d4532'); })]), 4, .005);
const foRou = hbOis('#8a7a58', '#f4ead8', '#4a4038', .024, 1, [[sph(.0155, 8, 6), '#f07a30', M9(0, .03, .0085, .92, 1.05, .95)], [sph(.0128, 8, 6), '#f07a30', M9(0, .05, .0245, .96, .95, .8)]]);
const foAll = [foHer, foEpi, foFle, foRon, foMur, foBoB, foBoF, foChB, foChF, foFou, foJac, foSou, foMou, foTro, foRou];
/* ---------- le lieu : trouvé une fois, gardé pour toujours ---------- */
 
function foBon(q) { return okDeer(q) && H(q) < .09 && !ruWet(q, .075) && !trees.some(t => !t.dead && angB(t.p, q) < .074) && !rocks.some(r => !r.dead && angB(r.p, q) < .06); }
function foLieu() { let b = null, bs = -1; const ex = [NT.on && NT.cl, NT.on && NT.cb, NT.on && NT.ce, NT.S && NT.S.c, FE.on && FE.c, IL.on && IL.c, KN.on && KN.c, OZ.on && OZ.c, JG.on && JG.c, ME.m.T && ME.m.T.c && tlV(ME.m.T.c)].filter(Boolean); for (let i = 0; i < 3200; i++) { const y = 1 - 2 * (i + .5) / 3200, r = Math.sqrt(1 - y * y), a = i * 2.39996323; if (Math.abs(y) > .82) continue; const q = _foA.set(Math.cos(a) * r, y, Math.sin(a) * r); if (!foBon(q) || ex.some(c => angB(c, q) < .16) || NT.T && NT.T.some(t => angB(t.p, q) < .08)) continue; let n = 0; for (const t of trees) if (!t.dead && angB(t.p, q) < .2) n++; let pl = 0; for (let k = 0; k < 6; k++) pl = Math.max(pl, Math.abs(H(offsetDir(q, .055, k * 1.05, _foB)) - H(q))); const s = Math.min(n, 9) - pl * 160; if (s > bs) { bs = s; b = q.clone(); } } return b; }
 
 
 
 
const FOS = [[0, .6, 'La terre est nue. Les troncs couchés gardent le frais'], [.6, 1.6, 'Les épilobes d’abord : ils n’aiment que les endroits où quelque chose a fini'], [1.6, 3, 'Les ronces ont fermé la porte. Dessous, de jeunes arbres poussent à l’abri'], [3, 6, 'Les bouleaux sont pressés. Ils savent qu’ils ne font que passer'], [6, 10, 'À l’ombre des bouleaux, les chênes prennent leur temps'], [10, 13, 'Les bouleaux s’en vont. Les chênes se touchent'], [13, 99, 'La clairière s’est refermée. Seule la souche sait']], foStade = a => FOS.findIndex(s => a >= s[0] && a < s[1]);
const FOP = ['foterre', 'foepilobe', 'foronce', 'fobouleau', 'foombre', 'fochene', 'fofermee'];
 
 
 
 
function foLeg(t) { const l = $('foL'); if (!l) return; l.hidden = !t; if (t) l.textContent = t; }
{ const l = document.createElement('div'); l.id = 'foL'; l.hidden = true; l.setAttribute('role', 'status'); document.body.appendChild(l); const s = document.createElement('style'); s.textContent = '#foL{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(96px + env(safe-area-inset-bottom));z-index:12;width:max-content;max-width:min(calc(100vw - 150px),460px);box-sizing:border-box;padding:12px 18px;border-radius:16px;background:rgba(255,253,246,.95);color:#2a2a35;border:2px solid #2a2a35;font-size:17px;line-height:1.4;text-align:center}#foL[hidden]{display:none}'; document.head.appendChild(s); }
 
FOM.brancher();
