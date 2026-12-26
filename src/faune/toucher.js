/* ================= v144 : le toucher =================
   Se toucher sans se traverser. Chaque espèce connaît sa demi-largeur et la portée de son museau ; on s'approche, puis on se glisse jusqu'au contact, et l'on y reste.
   Nez à nez pour se saluer, tête-bêche pour se toiletter, épaule contre épaule pour dormir, le flanc contre un arbre quand ça gratte. */
class ToucherLesBetes {
  w = { sheep: .0213, deer: .0091, fox: .0071, wolf: .0102 };
  n = { sheep: .0362, deer: .029, fox: .029, wolf: .043 };
  st = {};

  aleatoire(k, e) { return this.w[k] * (e.sc || 1); }

  bruit(k, e) { return this.n[k] * (e.sc || 1); }

  noterVu(s, e) { this.st[s] = (this.st[s] || 0) + 1; if (e.p.dot(CZ.vc) < .95 || CAR.vus[s] > CAR.t - 90) return; CAR.vus[s] = CAR.t; CZ.evenement(s, e.p); z2See(s, e.p); }
}
const TOU = new ToucherLesBetes();
 
/* où se mettre, selon le geste : à côté, ou en face */
function toOu(k, e, o, v, out) { if (v === 'museau') return out.copy(o.p).addScaledVector(o.head, (TOU.bruit(k, e) + TOU.bruit(k, o)) * .96).normalize(); _caC.crossVectors(o.p, o.head).normalize(); if (_caC.dot(e.p) < 0) _caC.negate(); return out.copy(o.p).addScaledVector(_caC, (TOU.aleatoire(k, e) + TOU.aleatoire(k, o)) * .97).normalize(); }
/* les derniers centimètres : un pas de côté, sans hâte */
function toColle(e, p, dt, ok) { const a = angB(e.p, p); if (a < .0006) return 1; if (!ok(p)) return 1; _caB.copy(e.p).lerp(p, Math.min(1, Math.min(.011 * dt, a) / a)).normalize(); e.head.addScaledVector(_caB, -e.head.dot(_caB)).normalize(); e.p.copy(_caB); return a < .002; }
 
/* le flanc contre un tronc */
function toArbre(e) { return nearestIn(trees.filter(t => !t.dead && t.amt >= 1 && t.p.dot(e.p) > Math.cos(.17)), e.p, .17, () => true); }
function toFrotte(k, e, c, dt, t, q, va, tourne) { const T = c.o2; if (!T || T.dead) { caFin(e); return false; } const K = CAK[k], r = (.07 * trunkS(T)) / R + TOU.aleatoire(k, e) * 1.02; _caA.copy(e.p).addScaledVector(T.p, -e.p.dot(T.p)).normalize(); _caC.copy(T.p).addScaledVector(_caA, r).normalize(); const but = c.p2 || (c.p2 = _caC.clone()); if (!c.ph) c.p2.copy(_caC); if (!va(but, .012, K.v)) return true; if (!e.cra) return false; e.st = k === 'fox' ? 'sit' : 'idle'; if (k === 'fox') e.t = 1;
  if (!c.dx) c.dx = new V3().crossVectors(c.p2, _caA).normalize().multiplyScalar(c.s); _caB.copy(e.p).addScaledVector(c.dx, .1).normalize(); tourne(_caB); const u = Math.sin(t * 5.2) * (Math.sin(t * .9) > -.35 ? 1 : 0); _caC.copy(c.p2).addScaledVector(c.dx, .0055 * u).normalize(); if (t > .5) toColle(e, _caC.clone(), dt * 3, () => true); const cote = Math.sign(_caB.crossVectors(e.p, e.head).dot(_caA)) || 1; c.rl = -cote * (.1 + .05 * u) * Math.min(1, t); q.h = -.15 + .22 * u; q.y = cote * -.3; if (Math.abs(u) > .9) { T.shk = Math.max(T.shk || 0, .22); if (Math.random() < dt * 5) burst(0, e.p, [ECO.si === 2 ? '#e09a3a' : '#a9855a', '#d8c7a8'], 1, .5, .7, .9, .016, 1.6); } return true; }
