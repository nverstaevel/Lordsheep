/* ================= v197 : le voyage de l'eau =================
   La goutte que l'on suit s'enfonce : on descend avec elle, entre les cailloux et les racines, jusqu'à la nappe. Elle glisse sous les voisins, puis ressort au bord de la rivière. */
class VoyageDeLEau extends Systeme {
  on = 0;
  G = null;
  d = 1;
  st = { fini: 0, bu: 0, quitte: 0 };

  constructor() { super('VE'); }

  recommencer() { this.on = 0; }

  dessiner(rdt) { this.dessinerVe(rdt); }

  entre(G) { if (this.on || UT.on || UT.k > 0 || DV.on || MT.play || UA.on || GU.on || HIS.on || LOAD.on || document.body.classList.contains('photo') || PHS.on || !$('czPanel').hidden) return; const t = G.tree, p = t ? t.p : utPres(G.p); if (!p || Planete.estPolaire(p) || !ssOuvre(p)) return; const D = G.way && G.way.length ? G.way[G.way.length - 1].clone() : null; if (!D) return;
  Object.assign(this, { on: 1, G, d: 1, x: 0, y: -.1, vx: 0, st0: 'desc', n: 0, t: 0, T: [], tree: t ? 1 : 0, D, libre: 0, Q: null }); UT.K = null; UT.pr = null; const fe = CF7.fol; if (!UT.entrer(p.clone())) { this.on = 0; return; } UT.fe = null; if (CF7.fol !== fe && !fe) CF7.fol = null; if (t && UT.K.k !== 'racine') this.tree = 0;
  UTM.ax.copy(D).addScaledVector(UTM.o, -D.dot(UTM.o)); if (UTM.ax.lengthSq() < 1e-6) UTM.ax.copy(randT0(UTM.o)); UTM.ax.normalize(); UTM.sens = 1; const r = veRive(D); if (r) UTM.L.set(2, ['rive', r]); this.x = this.porte(UT.K); this.y = UT.sol(this.x) - .06; vePose(UT.K); UT.X = UT.x = this.x; UT.Y = UT.y = .1; UT.Z = 1.9; UT.borner(); }

  /* entrer là où la terre est pleine, pas dans un terrier */
  porte(P) { if (this.tree) return .34; let b = 0, bs = -1; for (let x = -.8; x <= .81; x += .2) { let s = Math.random() * .3; for (let y = .15; y < 1.3; y += .15) if (!P.dans || !P.dans(x, y, .05)) s++; if (ssMouille(x)) s = -9; if (s > bs) { bs = s; b = x; } } return b; }

  finir(ok) { if (!this.on) return; const G = this.G; this.on = 0; this.st[ok ? this.tree ? 'bu' : 'fini' : 'quitte']++; if (UT.K) UT.K.B = UT.K.B.filter(b => b.k !== 'goutteV'); if (ok) { G.p.copy(this.D); G.way = []; } if (UT.on) UT.sortir(); if (CY.G === G) { G.lost = 0; G.tt = 0; Regard.suivre({ p: G.p, k: 'goutte', t: G.t }); CF7.zd = 14; } }

  /* le long des racines, vers le tronc */
  racine(P) { let b = null, bd = 9; for (const Q of P.ra) for (let i = 1; i < Q.length; i++) { const d = Math.hypot(Q[i][0] - this.x, (Q[i][1] - this.y) * .8); if (d < bd) { bd = d; b = [Q, i]; } } if (!b) return null; const L = []; let [Q, i] = b; for (let n = 0; n < 6; n++) { for (; i >= 0; i--) L.push([Q[i][0], Q[i][1]]); const o = Q[0]; if (o[1] < .09) break; let m = null, md = 9; for (const q of P.ra) if (q !== Q) q.forEach((a, j) => { const d = Math.hypot(a[0] - o[0], a[1] - o[1]); if (d < md) { md = d; m = [q, j]; } }); if (!m || md > .12) break; [Q, i] = m; } L.push([0, .02], [0, -.55]); return L; }

  dessinerVe(rdt) { if (!this.on) return; const P = UT.K, G = this.G; if (!UT.on || !P || CY.G !== G) return this.finir(0); G.lost = 0; if (UT.k < .8 || paused) return; const dt = Math.min(.05, rdt), d = this.d; CZ.idle = 0; this.t += dt; this.libre = Math.max(0, this.libre - dt); const nap = veNap();
  if (this.st0 === 'desc') { let v = .085, p = Math.sin(this.t * 1.7) * .02; for (const q of P.pi) { const a = this.x - q[0], b = this.y - q[1], l = Math.hypot(a, b); if (l < q[2] + .035 && b < q[2] * .6) { p += (a >= 0 ? 1 : -1) * .13 * (1 - l / (q[2] + .035)) + (a >= 0 ? .05 : -.05); v *= .45; } } if (P.dans && P.dans(this.x, this.y, 0)) v = .4; this.vx += (p - this.vx) * Math.min(1, dt * 6); this.x += this.vx * dt * 2; this.y += v * dt; if (this.tree && this.y > .42) { this.Q = this.racine(P); this.st0 = this.Q ? 'rac' : 'desc'; if (!this.Q) this.tree = 0; else { this.i = 0; Sons.bruit('soin', P.p); } } else if (this.y >= nap) { this.st0 = 'lat'; Sons.bruit('plip', P.p); UT.noter('utgoutte', P.p); } }
  else if (this.st0 === 'rac') { const q = this.Q[this.i], a = q[0] - this.x, b = q[1] - this.y, l = Math.hypot(a, b), s = .15 * dt; if (l < s) { if (++this.i >= this.Q.length) { UT.noter('utbue', P.p); return this.finir(1); } } else { this.x += a / l * s; this.y += b / l * s; } }
  else if (this.st0 === 'lat') { if (!UTM.an) this.x += .24 * dt * d; this.y += (nap + .035 * Math.sin(this.t * .9) - this.y) * Math.min(1, dt * 2); if (UT.rv && this.n && this.x * UT.rv.s > UT.rv.x0 - .25) { this.st0 = 'sort'; this.t = 0; } else if (!UTM.an && this.x * d > UTW - .3) { if (this.n >= 3 || !utVoisin(d)) return this.finir(1); this.n++; this.x -= d * (2 * UTW - UTMP); UTM.o0 = 0; P.B = P.B.filter(b => b.k !== 'goutteV'); vePose(UT.K); this.T = []; const w = innerWidth / 2 / UT.vue(); UTM.an.X = clamp(this.x, -UTW + w, UTW - w); } }
  else { const x = UT.rv ? UT.rv.s * (UT.rv.x0 + .42) : this.x, k = Math.min(1, dt * .8); this.x += (x - this.x) * k; this.y += (.16 - this.y) * k; if (this.t > 4.2) return this.finir(1); }
  this.T.push([this.x, this.y]); if (this.T.length > 90) this.T.shift(); if (!UTM.an && !this.libre) { const k = Math.min(1, dt * 2.4); UT.X += (this.x - UT.X) * k; UT.Y += (this.y + (this.st0 === 'desc' ? .12 : -.12) - UT.Y) * k; UT.Z += (1.9 - UT.Z) * Math.min(1, dt); UT.borner(); } UT.id = 0; }
}
const VE = new VoyageDeLEau();
 
/* un endroit au sec, tout près de l'eau */
function veRive(D) { for (let o = .012; o < .09; o += .012) for (let i = 0; i < 10; i++) { const q = Sphere.decaler(D, o, i * TAU / 10 + o * 9, new V3()); if (Planete.altitude(q) > LAND + .002 && Planete.paysDuSousSol(q) !== 'mer' && Planete.paysDuSousSol(q) !== 'eau' && Planete.pays(q) !== 'mer' && Planete.pays(q) !== 'eau') { const e = ssEau(q); if (e && e[0] < .05) return q; } } return null; }
 
function vePose(P) { if (!P.B.some(b => b.k === 'goutteV')) P.B.push({ k: 'goutteV' }); }
const veNap = () => Math.min(UT.nape + .06, UTH - .16);
 
 
 
SSH.goutteV = (b, P, g, dt, now, h) => { if (!VE.on || P !== UT.K) return; for (let i = 0; i < VE.T.length; i += 5) { const [x, y] = VE.T[i], k = i / VE.T.length; utO(g, x, y, .012 * k, .014 * k, 0, '#8fd6f470', 0); } const x = VE.x, y = VE.y, G = g.createRadialGradient(x, y, .01, x, y, .15); G.addColorStop(0, '#c8f0ff90'); G.addColorStop(1, '#c8f0ff00'); g.fillStyle = G; g.fillRect(x - .15, y - .15, .3, .3); const s = 1 + .06 * Math.sin(now * 3), e = VE.st0 === 'desc' ? 1 : .6; g.beginPath(); g.moveTo(x, y - .05 * e * s); g.bezierCurveTo(x + .012, y - .026, x + .03 * s, y - .012, x + .03 * s, y + .008); g.arc(x, y + .008, .03 * s, 0, Math.PI); g.bezierCurveTo(x - .03 * s, y - .012, x - .012, y - .026, x, y - .05 * e * s); g.fillStyle = '#2a9df0'; g.fill(); g.strokeStyle = INK; g.lineWidth = .006; g.stroke(); utO(g, x - .011, y + .001, .006, .009, .3, '#e8f8ff', 0); h('goutteV', x, y, .06); };
UTTX.goutteV = 'La goutte. Elle n’est pas pressée';
VE.brancher();
document.head.insertAdjacentHTML('beforeend', '<style>body.ut #cyc{display:none}</style>');
