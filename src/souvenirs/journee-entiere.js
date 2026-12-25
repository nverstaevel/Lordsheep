/* ================= v233 : une journée entière =================
   On attend l'aube auprès de quelqu'un, et on ne le quitte plus jusqu'au soir : où il va manger, qui il croise, quand il s'arrête.
   Rien ne s'affiche. Quand il dort, on recule un peu, et le chemin de sa journée s'allume un instant sur le sol. Le reste est dans sa page. */
const JRN = { on: 0, st: '', id: null, k: '', t: 0, c0: 0, T: [], L: [], vu: {}, ph: -1, lu: 0, pt: 0, fi: 0, el: 0, n: 0 }, _jrK = new THREE.Color();
const jrPas = mkIM(new THREE.CircleGeometry(.021, 9).rotateX(-Math.PI / 2), MOBILE ? 150 : 260, new THREE.MeshBasicMaterial({ transparent: true, opacity: .85, depthWrite: false, ...LUEUR }));
const JRH = [['Au petit matin', 12.9], ['Le matin', 13.9], ['Vers midi', 14.6], ['L’après-midi', 13.9], ['Le soir', 13], ['La nuit', 12.7]];
const jrEnt = () => { for (const e of ME.P.values()) if (e.me && e.me.id === JRN.id && isFinite(e.p.x)) return e; return null; };
/* l'heure qu'il est pour lui : 0 à l'aube, 1 au coucher */
function jrHeure(e) { const u = (CLK - JRN.c0) / 90; if (e.p.dot(sunDir) < -.02 && u > .2) return 5; return u < .1 ? 0 : u < .2 ? 1 : u < .32 ? 2 : u < .42 ? 3 : 4; }
function jrVa(id) { JRN.id = id; const e = jrEnt(); if (!e) return; meOuvre(false); meVa(id); Object.assign(JRN, { on: 1, st: 'aube', k: e.me.k, t: 0, T: [], L: [], vu: {}, ph: -1, fi: 0, el: e.p.dot(sunDir) }); if (paused) setSpeed(1); }
function jrStop() { if (!JRN.on) return; if (JRN.st === 'aube' && speed === 4 && !UA.on) uaTemps(1); JRN.on = 0; JRN.st = ''; }
/* ce qu'il fait, dit en peu de mots, une fois par moment de la journée */
function jrFait(e) { const i = e.me, f = i.s === 'f', c = e.cra || e.cax, s = e.st; const il = f ? 'elle ' : 'il '; if (e.adieu) return null; if (e.al > 0 || e.run > 0 || s === 'flee') return ['fuite', '💨', 'une alerte, et tout le monde a couru'];
  if (e.et || e.z3 && e.z3.on && (e.z3.k === 'drink' || e.z3.k === 'mare')) return ['eau', '💧', 'un long moment au bord de l’eau']; if (e.z3 && e.z3.on) return e.z3.k === 'shelter' ? ['pluie', '🌧️', 'à l’abri de la pluie, sous un arbre'] : ['ombre', '🌳', 'une halte à l’ombre'];
  if (c && c.o && c.o.me && c.ph !== 0) return ['o' + c.o.me.id, '🤝', `avec ${c.o.me.n}${c.o.me.k === i.k ? '' : ', ' + meMot(c.o.me)}`]; if (c && (CADIT[c.k])) return ['c' + c.k, '·', il + CADIT[c.k]];
  if (isNight(e.p) && (s === 'sleep' || s === 'rest' || e.rg && e.rg.f > .7)) return ['dort', '🌙', il + `s’est couché${meE(i)}, et n’a plus bougé`];
  if (s === 'eat' || s === 'graze') return ['mange', '🌿', i.k === 'wolf' || i.k === 'fox' ? il + 'a mangé, sans se presser' : 'de l’herbe, encore de l’herbe']; return null; }
const jrMonte = e => { const a = CLK / 90 * TAU; return Math.cos(a) * e.p.z - Math.sin(a) * e.p.x; };
/* ce jour-là, le soleil prend son temps */
const jrLent = () => JRN.on && JRN.st === 'jour' ? .5 : 1;
const jrVu = k => { czEvent(k, CZ.vc); z2See(k, CZ.vc); };
function jrFin(e) { const i = e.me; JRN.st = 'fin'; JRN.t = 0; JRN.n++; i.jr = { a: ME.m.an, s: ECO.si, L: JRN.L.slice(0, 12) }; ME.sale = 1; meDit('🌅', `Une journée entière avec ${i.n}, de l’aube à la nuit.`, i); CF7.zd = 16.6; jrVu('jrjour'); }
function jrSim(dt) { if (!JRN.on || !ME.on || MT.play) return; const e = jrEnt(); if (!e || !isCozy() || UA.on || GU.on || CF7.fol && (!CF7.fol.p || CF7.fol.p !== e.p) || !CF7.fol && JRN.st !== 'fin') return jrStop(); const el = e.p.dot(sunDir), mo = jrMonte(e); JRN.t += dt;
  if (JRN.st === 'aube') { if (JRN.t > 1.2) { const la = el > .02 && el < .4 && mo > 0; if (la || JRN.t > 110) { uaTemps(1); JRN.st = 'jour'; JRN.t = 0; JRN.c0 = CLK - (la ? Math.max(0, el) * 14 : 0); } else uaTemps(4); } JRN.el = el; return; } JRN.el = el; if (JRN.st !== 'jour') return;
  if ((JRN.pt -= dt) <= 0) { JRN.pt = .25; const l = JRN.T[JRN.T.length - 1]; if (JRN.T.length < jrPas.instanceMatrix.count && (!l || angB(l, e.p) > .011)) JRN.T.push(e.p.clone()); }
  if ((JRN.lu -= dt) <= 0) { JRN.lu = .5; const h = jrHeure(e); if (h !== JRN.ph) { if (JRN.ph >= 0 && !JRN.L.some(l => l[0] === JRN.ph)) JRN.L.push([JRN.ph, '·', ['le jour se lève, et rien ne presse', 'rien de particulier', 'il fait bon', 'le temps passe', 'la lumière baisse', 'tout est calme'][JRN.ph]]); JRN.ph = h; CF7.zd = JRH[h][1]; } const x = jrFait(e); if (x && (x[0] !== 'dort' || h === 5)) { const c = h + x[0]; JRN.vu[c] = (JRN.vu[c] || 0) + 1; if (JRN.vu[c] === (x[0] === 'fuite' ? 1 : 3) && JRN.L.filter(l => l[0] === h).length < 3 && !JRN.L.some(l => l[2] === x[2] && l[0] > h - 2)) JRN.L.push([h, x[1], x[2]]); }
    const u = (CLK - JRN.c0) / 90; if (h === 5 && (u > .62 || JRN.vu['5dort'] > 14) || u > .95) jrFin(e); } }
/* le chemin de la journée : il s'allume du matin vers le soir, et s'éteint pareil */
function jrFrame(rdt, now) { jrPas.count = 0; if (JRN.st !== 'fin') return; JRN.fi += rdt; const t = JRN.fi, N = JRN.T.length; if (t > 15) { JRN.on = 0; JRN.st = ''; if (CF7.fol) CF7.zd = 13.4; return; } let n = 0; for (let i = 0; i < N; i++) { const p = JRN.T[i], u = i / N, k = smS(u * 5, u * 5 + 1, t) * (1 - smS(9 + u * 4, 11 + u * 4, t)); if (k < .02 || p.dot(CZ.vc) < .4) continue; czBasis(p, tgFixe(p), czGr(p) + .012, .7 + .5 * k); jrPas.setMatrixAt(n, _zM); jrPas.setColorAt(n++, _jrK.setRGB(1, .86 - .2 * u, .5 + .4 * u).multiplyScalar(k * .8)); } jrPas.count = n; if (n) { jrPas.instanceMatrix.needsUpdate = true; if (jrPas.instanceColor) jrPas.instanceColor.needsUpdate = true; } }
const jrHtml = i => i.jr && i.jr.L.length ? `<h4 class="bkh">Sa journée avec vous</h4>` + [0, 1, 2, 3, 4, 5].map(h => { const L = i.jr.L.filter(l => l[0] === h); return L.length ? `<p><i>${L[0][1] === '·' ? '🌤️' : L[0][1]}</i>${JRH[h][0]}, ${L.map(l => meH(l[2])).join(' ; puis ')}.</p>` : ''; }).join('') : '';
$('czvJ').addEventListener('click', () => { const id = VL.id; $('czVie').hidden = true; jrVa(id); });
RG.push({ k: 'JRN', reset() { JRN.on = 0; JRN.st = ''; JRN.T = []; }, sim: jrSim, frame: jrFrame });
