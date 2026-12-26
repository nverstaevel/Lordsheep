/* ================= v185 : la couleur des soirs =================
   Aucun coucher de soleil ne ressemble au précédent : l'air garde la mémoire du jour. Lavé par la pluie il vire au rose, chargé de poussière il s'embrase, au pôle il traîne en pastel.
   Et par grand froid, quand l'air est plein de petits cristaux, le soleil sort avec un anneau et deux faux soleils à ses côtés. */
class CouleursDuSoir extends Systeme {
  on = 1;
  ty = '';
  k = 0;
  h = 0;
  st = {};
  A = [0, 0, 0].map(() => new THREE.Color('#ffffff'));

  constructor() { super('CLS'); }

  recommencer() { this.ty = ''; this.k = this.h = this.l = 0; this.st = {}; this.hv = 0; this.pl = 0; }

  vivre(dt) { if (!this.on || !enContemplation()) return; this.pl = Planete.pleut(contemplation.vc) ? 34 : Math.max(0, (this.pl || 0) - dt); if ((this.t = (this.t || 0) - dt) > 0) return; this.t = 1.5; const e = contemplation.vc.dot(directionDuSoleil), ty = Math.abs(e) > .42 ? '' : this.type(); if (!this.ty || ty && ty !== this.ty && Math.abs(e) > .3) { if (ty) this.ty = ty; this.vu = 0; } if (!this.vu && Math.abs(e) < .07 && positionDeVue.d < 26 && !Planete.pleut(contemplation.vc)) { this.vu = 1; if (this.ty === 'braise' || this.ty === 'rose' || this.ty === 'pastel') this.noterVu('cl' + this.ty, contemplation.vc); else if (this.ty === 'framboise' || this.ty === 'givre') this.noterVu('cl' + this.ty, contemplation.vc); } }

  dessiner(rdt) { const on = this.on && enContemplation() && !relief.play && !plongee.on; clsH.visible = clsL.visible = false; if (!on) return; this.k += (1 - this.k) * Math.min(1, rdt * .4); if (this.ty) this.A.forEach((c, i) => c.lerp(clsC.set(TYPES_DE_SOIR[this.ty][i]), Math.min(1, rdt * .5)));
  const vc = contemplation.vc, e = vc.dot(directionDuSoleil), froid = troisSoleils.k < .03 && (Planete.estEnneige(vc) || clA(vc) === 'polaire') && !Planete.pleut(vc) && !(leCiel.v > .1) && e > .02 && e < .62 ? 1 : 0; this.h += (froid - this.h) * Math.min(1, rdt * .35); if (this.h > .02) { clsH.visible = true; clsH.position.copy(sunBall.position); clsH.scale.set(46, 46, 1); clsH.material.opacity = .8 * this.h; if (this.h > .8 && !this.hv) { const s = plA.copy(sunBall.position).project(camera); if (s.z < 1 && Math.abs(s.x) < .8 && Math.abs(s.y) < .9) { this.hv = 1; this.noterVu('clanneau', vc); } } }
  /* la lune, derrière un voile de cirrus */
  const lu = cielsDeNuages.ty === 'cirrus' && e < -.1 && lune.visible ? 1 : 0; this.l = (this.l || 0) + (lu - (this.l || 0)) * Math.min(1, rdt * .3); if (this.l > .02) { clsL.visible = true; clsL.position.copy(lune.position); clsL.scale.set(40, 40, 1); clsL.material.opacity = .3 * this.l; } }

  type() { if (Horloge.montee({ p: contemplation.vc }) > 0) return aubType(); const q = contemplation.vc, k = clA(q), j = Math.floor(heureDuMonde / 90 + .25), r = Math.abs(Math.sin(j * 78.233 + (memoireDePlanete.m ? memoireDePlanete.m.seed % 89 : 5)) * 43758.5453) % 1; if (this.pl > 0) return 'rose'; if (k === 'desert' || k === 'bush' || k === 'savane' && r < .6 || liensDuMonde.centre() < -.5 && ecosysteme.si === 1) return 'braise'; if (k === 'polaire') return 'pastel'; if (k === 'jungle' || k === 'mangrove') return 'miel'; if (ecosysteme.si === 3) return r < .5 ? 'pastel' : 'lilas'; return r < .34 ? 'or' : r < .6 ? 'rose' : r < .8 ? 'lilas' : 'miel'; }

  noterVu(k, p) { this.st[k] = (this.st[k] || 0) + 1; contemplation.evenement(k, p); Carnet.remarquer(k, p); }

  /* i : horizon, milieu, haut. La teinte du soir n'entre que quand le soleil est bas */
  teinter(i, c, e, triste) { if (!this.on || !this.ty) return c; const w = Math.exp(-Math.pow((e - .03) / .15, 2)) * [.62, .72, .5][i] * this.k * (1 - Math.min(1, triste * 2)); return w > .01 ? c.lerp(this.A[i], w) : c; }
}
const couleursDuSoir = new CouleursDuSoir();
const clsC = new THREE.Color();
/* horizon, milieu, haut */
const TYPES_DE_SOIR = { or: ['#ffe08a', '#ffa552', '#6a78c0'], rose: ['#ffd2c4', '#f58fae', '#7a62b8'], braise: ['#ffb45e', '#e8553c', '#6b3a68'], pastel: ['#ffe6d8', '#d9b6e0', '#86a4e0'], lilas: ['#f6c6d8', '#a986d6', '#48509e'], miel: ['#fff0b4', '#f5bf62', '#6f97b8'] };
 
 
 
/* l'anneau de givre */
const clsH = (() => { const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), I = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i - n / 2 + .5) / (n / 2), v = (j - n / 2 + .5) / (n / 2), r = Math.hypot(u, v), d = r - .74, a0 = d < 0 ? Math.exp(-d * d / .0004) : Math.exp(-d * d / .006), s = Math.exp(-(Math.pow(Math.abs(u) - .77, 2) / .0028 + v * v / .0012)), q = Math.exp(-(Math.pow((Math.abs(u) - .84) / .1, 2) + v * v / .0004)) * (Math.abs(u) > .77 ? .6 : 0), a = Math.min(1, a0 * .34 + s * .95 + q * .5) * clamp((1 - r) * 12, 0, 1), k = clamp((r - .72) / .09, 0, 1), o = (j * n + i) * 4; I.data[o] = 255; I.data[o + 1] = 214 + 38 * k; I.data[o + 2] = 176 + 79 * k; I.data[o + 3] = 255 * a; } x.putImageData(I, 0, 0); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0, ...LUEUR })); s.visible = false; s.renderOrder = -3; scene.add(s); return s; })();
const clsL = new THREE.Sprite(clsH.material.clone()); clsL.visible = false; clsL.renderOrder = -3; scene.add(clsL);
 
 
couleursDuSoir.brancher();
