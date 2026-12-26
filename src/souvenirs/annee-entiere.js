/* ================= v86 : une année entière =================
   Une visite guidée : la caméra s'arrête aux plus belles scènes de chaque saison, et entre deux scènes le temps file. */
const UAPAS = 18, UASCENE = 17;
class AnneeEntiere {
  on = 0;
  pz = 0;
  st = '';
  t = 0;
  n = 0;
  c0 = 0;
  but = 0;
  si = -1;
  s0 = 0;
  c = null;
  vu = {};
  w = 0;
  liste = [];
  p0 = 0;
  re = 0;
  tt = 0;

  choisir() { const K = [], vu = k => this.vu[k] || 0, note = (c, w) => { if (!c || !c.p || !isFinite(c.p.x)) return; if (c.mer && this.nm) w *= .25 / this.nm; w *= PRM.poids(c.p); const nuit = isNight(c.p) && !UANUIT.has(c.k); K.push([w * (vu(c.k) ? .12 / vu(c.k) : 1) * (nuit ? .12 : 1) / (1 + .5 * angB(CF, c.p)) * rnd(.75, 1.3), c]); };
  for (const c of uaSaison()) note(c, this.n % 2 ? 9 : 40);
  const V = CZ.lookAll(); for (const o of CZ.signaler()) { if (o.k === 'village' || o.k === 'rain') continue; let b = null, bd = Math.cos(.05); for (const v of V) { const d = v.p.dot(o.p) + (v.k === o.k ? .002 : 0); if (d > bd) { bd = d; b = v; } } if (b) note({ k: b.k, p: b.p, o: b.o, z: clamp(o.d, 12.6, 16), t: b.t, mer: o.k === 'recif' || !!o.dv }, 6 + Math.min(24, o.w)); else if (UAL[o.k]) note({ k: o.k, p: o.p.clone(), z: Math.min(o.d, 22), t: UAL[o.k], libre: 1 }, 9); }
  K.sort((a, b) => b[0] - a[0]); return K[0] ? K[0][1] : null; }

  aller(st) { this.st = st; this.t = 0; if (st === 'recul') { czFollow(null); uaDit(''); if (DV.on) dvOut(); if (RS.on) RS.sortir(); CF7.zd = 21; CZ.camTg = null; this.but = this.c0 + this.n * UAPAS; uaTemps(CLK < this.but ? 4 : 1); } }

  depart() { CY.montrer(false); czFollow(null); Object.assign(this, { on: 1, pz: 0, n: 0, c0: CLK, si: -1, s0: ECO.si, vu: {}, w: 0, nm: 0, liste: [], p0: uaPages(), re: 0, tt: 0 }); if (paused) setSpeed(1); $('ua').hidden = false; $('uaS').innerHTML = [0, 1, 2, 3].map(i => `<i>${UAS[(this.s0 + i) % 4][0]}</i>`).join(''); document.body.classList.add('ua'); this.aller('recul'); this.barre(); }

  /* une main sur la planète : la visite attend */
  main() { if (!this.on || this.pz) return; this.pz = 1; uaTemps(1); uaDit(''); this.barre(); }

  reprendre() { this.pz = 0; this.n = Math.max(this.n, Math.floor((CLK - this.c0) / UAPAS)); if (paused) setSpeed(1); this.aller('recul'); this.barre(); }

  barre() { const k = clamp((CLK - this.c0) / 288, 0, 1); $('uaB').style.transform = `scaleX(${k.toFixed(3)})`; const j = (ECO.si - this.s0 + 4) % 4, L = $('uaS').children; for (let i = 0; i < L.length; i++) L[i].classList.toggle('on', k < .97 || j ? i === j : i === 3); const p = $('uaP'), t = this.pz ? '▶ Reprendre' : '⏸ Pause'; if (p.textContent !== t) p.textContent = t; }

  titre(si) { this.si = si; $('uaT').innerHTML = `<b>${UAS[si][1]}</b><span>${UAS[si][2]}</span>`; $('uaT').classList.add('on'); this.tt = 5; }

  finir() { const n = this.liste.length, p = uaPages() - this.p0; uaStop(); czFollow(null); CF7.zd = 24; $('uaFt').textContent = `${n} scènes, ${p > 1 ? p + ' pages nouvelles dans le carnet' : p ? 'une page nouvelle dans le carnet' : 'et un carnet déjà bien rempli'}.`; $('uaFl').innerHTML = [0, 1, 2, 3].map(i => { const L = this.liste.filter(x => x[0] === i); return L.length ? `<li><i>${UAS[i][0]}</i>${L.slice(0, 2).map(x => x[1]).join('<br>')}</li>` : ''; }).join(''); $('uaF').hidden = false; $('uaR').focus(); }

  /* chaque image ; rend vrai quand la visite tient la caméra */
  cadrer(rdt) { if (!this.on) return false; if (this.tt > 0 && (this.tt -= rdt) <= 0) $('uaT').classList.remove('on'); if (paused) return true; if ((this.bt = (this.bt || 0) - rdt) <= 0) { this.bt = .5; this.barre(); } if (this.pz) return false; CZ.idle = 0; if (ECO.si !== this.si) this.titre(ECO.si);
  if (CLK - this.c0 >= 288) { this.finir(); return true; } this.t += rdt;
  if (this.st === 'recul') { this.tourner(null, rdt); if (this.t > 3.5 && (CLK >= this.but || this.t > 24)) { uaTemps(1); this.c = this.choisir(); if (!this.c) { this.n++; this.aller('recul'); } else this.aller('va'); } }
  else if (this.st === 'va') { const a = this.tourner(this.c.p, rdt); if (a < .7) CF7.zd = this.c.z; if (a < .03 || this.t > 16) { const c = this.c; this.w = 0; this.aller('scene'); if (c.libre) uaDit(c.t); else { czFollow(c); CF7.zd = c.z; } } }
  else if (this.st === 'scene') { const c = this.c; if (c.mer && this.t > 2.5) { const q = dvEau(c.p); c.mer = 0; if (q) { czFollow(null); if (dvIn(15, q)) { this.nm++; this.noter(c); this.aller('mer'); return true; } } } if (!c.libre && !CF7.fol) { if (this.t < 6 && this.re < 2) { this.re++; this.c = this.choisir(); if (this.c) { this.aller('va'); return true; } } this.suite(); return true; } if (c.libre) this.tourner(null, rdt); if (this.t > UASCENE) { this.noter(c); this.suite(); } }
  else if (this.st === 'mer') { if (!DV.on && DV.k <= .01 || this.t > 36) this.suite(); }
  return true; }

  noter(c) { this.vu[c.k] = (this.vu[c.k] || 0) + 1; this.liste.push([ECO.si, CF7.fol ? CF7.fol.t : c.t]); }

  suite() { this.re = 0; this.n = Math.max(this.n + 1, Math.floor((CLK - this.c0) / UAPAS)); this.aller('recul'); }

  /* tourner sans donner le vertige : on accélère et on freine doucement */
  tourner(p, rdt) { if (camS._th !== camS.th || camS._ph !== camS.ph) camFromAngles(); camS.tth = null; follow = false; let a = 0; if (p) { a = Math.acos(clamp(CF.dot(p), -1, 1)); this.w += (Math.min(.5, .03 + a * .9) - this.w) * Math.min(1, rdt * 1.6); _ca.crossVectors(CF, p); if (_ca.lengthSq() < 1e-10) { if (a < 1) return a; _ca.copy(CN); } } else { this.w += (.022 - this.w) * Math.min(1, rdt * 1.6); _ca.crossVectors(CF, CN); _ca.crossVectors(CF, _ca); }
  _cqq.setFromAxisAngle(_ca.normalize(), p ? Math.min(a, rdt * this.w) : rdt * this.w); CF.applyQuaternion(_cqq).normalize(); CN.applyQuaternion(_cqq); CN.addScaledVector(CF, -CF.dot(CN)).normalize(); camToAngles(); return a; }
}
const UA = new AnneeEntiere();
const UAS = [['🌱', 'Le printemps', 'Tout recommence'], ['☀️', 'L’été', 'Le soleil prend son temps'], ['🍂', 'L’automne', 'Chacun fait ses réserves'], ['❄️', 'L’hiver', 'Le monde se repose']];
/* ces endroits n'ont pas de bête à suivre : la caméra s'y pose, et la légende vient d'ici */
const UAL = { sunset: 'Le soleil passe derrière la planète', aurora: 'Les aurores dansent au-dessus du pôle', desert: 'Le désert, sans un bruit', rainbow: 'La pluie s’en va, il reste ses couleurs' };
const UANUIT = new Set(['aurora', 'ff', 'owl', 'bat', 'terrier', 'etourneau', 'cepe', 'verluisant', 'grandpaon', 'belledenuit', 'sphinx', 'frog', 'mesange', 'sunset', 'recif', 'brume']);
const uaPages = () => BOOK.filter(b => CZ.book[b[0]]).length;
const uaHiver = () => GN.ouvrables().map(D => ({ k: 'terrier', p: D.p, o: D, z: 15.1, t: GND[D.k].t }));
const uaSaison = () => [epVoir, etVoir, otVoir, uaHiver][ECO.si](1);
 
 
function uaTemps(v) { if (!paused && speed !== v) { setSpeed(v); czBarSync(); } }
const uaDit = t => { $('uaD').textContent = t; $('uaD').hidden = !t; };
 
function uaStop() { if (!UA.on) return; UA.on = 0; UA.c = null; $('ua').hidden = true; $('uaT').classList.remove('on'); uaDit(''); document.body.classList.remove('ua'); if (!paused) setSpeed(1); czBarSync(); }
 
 
 
 
 
 
 
 
 
$('czpUa').addEventListener('click', () => { czPanel(false); UA.depart(); }); $('uaP').addEventListener('click', () => { UA.pz || paused ? UA.reprendre() : UA.main(); }); $('uaX').addEventListener('click', uaStop); $('uaR').addEventListener('click', () => { $('uaF').hidden = true; }); $('uaE').addEventListener('click', () => { $('uaF').hidden = true; UA.depart(); });

/* ---------- le menu : les scènes du moment ---------- */
const UASC = ['💞 Les parades du printemps', '🌞 Les grandes chaleurs', '🍂 Le théâtre de l’automne', '❄️ Sous la neige'];
$('czpSc').addEventListener('click', () => { $('czPanel').hidden = true; setSpeed(czMenuSpd || 1); czBarSync(); [epVoir, etVoir, otVoir, gnVoir][ECO.si](); });

/* ---------- les vieilles animations reprises ---------- */
/* le hérisson se met vraiment en boule */
const uaBou = z3IM(merge([[sph(.05, 10, 8), '#6b5040', M(0, .045, 0, 1.05, .9, 1.05)], ...Array.from({ length: 44 }, (_, i) => { const y = 1 - 1.72 * (i + .5) / 44, r = Math.sqrt(1 - y * y), a = i * 2.39996, d = new V3(r * Math.cos(a), y, r * Math.sin(a)); if (d.z > .72 && Math.abs(d.x) < .45 && d.y < .45) return null; const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d)); m.setPosition(d.x * .058, .045 + d.y * .05, d.z * .058); return [cone(.0085, .032, 4), i % 3 ? '#3f2c22' : '#8a6a50', m]; }).filter(Boolean), [sph(.022, 8, 6), '#c9a27c', M(0, .036, .04, 1.1, .9, .7)], [sph(.0065, 6, 5), '#1a1210', M(0, .031, .057)], [sph(.008, 5, 4), '#a98262', M(.017, .05, .043)], [sph(.008, 5, 4), '#a98262', M(-.017, .05, .043)]]), 4, .006);
function uaBoule(g, rdt, now, curl) { g.bl = (g.bl ?? (curl ? 1 : 0)) + ((curl ? 1 : 0) - (g.bl ?? 0)) * Math.min(1, rdt * 5); if (g.bl < .5) return false; const s = TAILLE.hog * (.8 + .4 * (g.bl - .5)), p = g.st === 'curl'; czBasis(g.vp, czTour(g.vp, g.head), czGr(g.vp) - .004, s, .1, p ? .05 * Math.sin(now * 9 + g.ph) * Math.max(0, Math.sin(now * .9 + g.ph)) : 0, 0, .96 + (p ? .015 : .04) * Math.sin(now * (p ? 5 : 1.4) + g.ph)); svPose(uaBou, _zM); return true; }
/* la grenouille : elle se tasse, elle bondit, elle s'écrase un peu */
const uaSol = p => H(p) > 0 ? czGr(p) : R - (RV.nenupharEn(p) ? -.012 : .015);
function uaGren(f, rdt, now) { const h = f.hop >= 0, k = h ? Math.min(1, f.hop) : 0; if (h) f.la = .26; else f.la = Math.max(0, (f.la || 0) - rdt); let y = uaSol(f.p), sy = 1 + .05 * Math.sin(now * 5 + f.t), pi = 0; if (h) { const d = f.p0.distanceTo(f.p1) * R, a = f.bug ? .24 : clamp(.06 + .3 * d, .08, .24); y = Math.max(y, uaSol(f.p0) + (uaSol(f.p1) - uaSol(f.p0)) * k) + a * 4 * k * (1 - k); pi = k < .5 ? -.6 * (1 - k * 1.6) : -.12 + .5 * (k - .5); sy = 1.12 - .1 * k; } else if (f.la > 0) sy = 1 - .26 * Math.sin(Math.PI * f.la / .26); else if (f.t < .24) sy = 1 - .2 * Math.sin(Math.PI * .5 * (1 - Math.max(0, f.t) / .24)); czBasis(f.p, czTour(f.p, f.head), y, f.sc, pi, 0, 0, sy); }
