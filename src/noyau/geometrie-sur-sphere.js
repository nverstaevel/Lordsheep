/* ---------- Géométrie sur la sphère ---------- */
const _b1 = new V3(), _b2 = new V3();
function basis(p) { if (Math.abs(p.y) < 0.9) _b1.set(0, 1, 0); else _b1.set(1, 0, 0); _b1.cross(p).normalize(); _b2.crossVectors(p, _b1); }
function offsetDir(p, a, b, out) { basis(p); return out.copy(p).multiplyScalar(Math.cos(a)).addScaledVector(_b1, Math.sin(a) * Math.cos(b)).addScaledVector(_b2, Math.sin(a) * Math.sin(b)).normalize(); }
function tangentAt(p, b, out) { basis(p); return out.copy(_b1).multiplyScalar(-Math.sin(b)).addScaledVector(_b2, Math.cos(b)); }
function randAround(p, maxA, pred, tries = 20) { for (let i = 0; i < tries; i++) { const q = offsetDir(p, Math.sqrt(Math.random()) * maxA, Math.random() * TAU, new V3()); if (pred(q)) return q; } return null; }
/* un point libre : au moins minA de tous les points déjà pris (sinon le plus dégagé trouvé) */
function spotFree(c, r, ok, taken, minA, tries = 60) { let best = null, bd = -1; for (let i = 0; i < tries; i++) { const q = randAround(c, r, ok, 1); if (!q) continue; let m = 9; for (const t of taken) { const a = Math.acos(clamp(q.dot(t), -1, 1)); if (a < m) m = a; } if (m >= minA) return q; if (m > bd) { bd = m; best = q; } } return best; }
function randTangent(p) { basis(p); const b = Math.random() * TAU; return new V3().copy(_b1).multiplyScalar(Math.cos(b)).addScaledVector(_b2, Math.sin(b)); }
function toward(center, from, ang) { const d = new V3().copy(from).addScaledVector(center, -center.dot(from)); if (d.lengthSq() < 1e-9) d.copy(randTangent(center)); d.normalize(); return new V3().copy(center).multiplyScalar(Math.cos(ang)).addScaledVector(d, Math.sin(ang)).normalize(); }
const randDir = () => new V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize();
const _d = new V3(), _q = new V3(), _k = new V3(), _a = new V3();
const ROTC = [0, .4, .8, 1.2, 1.6, 2.1, -.4, -.8, -1.2, -1.6, -2.1];
// La nuit, chaque mouton entre par l'avant de la bergerie et se couche à sa place sur la paille (au lieu de se figer contre le mur du fond).
function barnSettle(s, c, dt, sp) {
  if (!c.door) return;
  if (!s.slot || s.slotC !== c) { /* une place sur le plancher (rayon ≤ .06), loin de la mangeoire et des poteaux */
    let a = (s.id * 2.39996) % TAU; const r = .012 + ((s.id * 7) % 5) * .012;
    for (let i = 0; i < 6; i++, a += 1.05) { s.slot = offsetDir(c.p, r, a, new V3()); if (!c.manger || s.slot.dot(c.manger) < Math.cos(.03)) break; }
    s.slotC = c; s.slotOk = 0; s.done = false; }
  if (s.slotOk) return;
  const dc = Math.acos(clamp(s.p.dot(c.p), -1, 1)), front = s.p.dot(c.door) >= c.p.dot(c.door) - .0004;
  const tg = dc > .07 && !front ? c.door : s.slot;
  const ok = stepToward(s, tg, sp * .6, dt, () => true);
  if (tg === s.slot && (ok || (s.done && s.p.dot(s.slot) > Math.cos(.03)))) s.slotOk = 1;
  s.done = false;
}
function stepToward(e, target, spd, dt, ok) { if (e.me && typeof crPas === 'function') spd = crPas(e, spd); if (e.vag > 0) spd = e.pasDuVieux(spd);
  const p = e.p, dot = clamp(p.dot(target), -1, 1), dist = Math.acos(dot);
  if (dist < 0.012) { e.stall = 0; return true; }
  if (e._tg === target && dist > e._d - spd * dt * .3) e.stall = (e.stall || 0) + dt; else e.stall = Math.max(0, (e.stall || 0) - dt * 2);
  e._tg = target; e._d = dist;
  if (e.stall > 2.5) { e.stall = 0; e.done = true; e.unreach = target; e.unreachT = T; e.tg = null; return false; }
  _d.copy(target).addScaledVector(p, -dot); if (_d.lengthSq() < 1e-12) _d.copy(e.head); _d.normalize(); if (VG && VG.on && spd < .032 && dist > .024 && Math.abs(p.y) < .94) VIE.courber(p, _d);
  const s = Math.min(spd * dt, dist), free = !ok(p);
  /* on regarde un peu devant soi : l'eau ou la falaise se contourne avant d'y toucher, d'un seul côté, au lieu d'hésiter à chaque pas */
  if (e.rT > 0) e.rT -= dt; if (e.rM > 0 && (e.rM -= dt) <= 0) e.rS = 0;
  const sd = e.rS || (_k.crossVectors(p, _d).dot(e.head) < 0 ? -1 : 1), vue = Math.min(.016, dist);
  for (let n = e.rT > 0 ? -1 : 0; n < 22; n++) { if (n < 0) { _k.copy(e.rD).addScaledVector(p, -p.dot(e.rD)); if (_k.lengthSq() < 1e-6) continue; _k.normalize(); } else { const r = ROTC[n % 11] * sd;
    _k.crossVectors(p, _d).multiplyScalar(Math.sin(r)).addScaledVector(_d, Math.cos(r)); }
    _q.copy(p).addScaledVector(_k, s).normalize();
    if (free || ok(_q) && (n > 10 || vue <= s || (_q.copy(p).addScaledVector(_k, vue).normalize(), ok(_q)) && (_q.copy(p).addScaledVector(_k, s).normalize(), true))) {
      p.copy(_q); e.head.lerp(_k, Math.min(1, dt * 8)); e.head.addScaledVector(p, -p.dot(e.head));
      if (e.head.lengthSq() < 1e-6) e.head.copy(_k).addScaledVector(p, -p.dot(_k));
      e.head.normalize(); e.blocked = 0; e.moving = 1; if (n % 11 > 0) { e.rS = n % 11 > 5 ? -sd : sd; e.rT = Math.min(.35, dist / spd * .4); e.rM = 3; if (n % 11 > 5) { if (e.rF > T) e.stall = (e.stall || 0) + 1.2; e.rF = T + 3; } e.rD = (e.rD || new V3()).copy(_k); } return false;
    }
  }
  e.blocked = (e.blocked || 0) + dt; if (e.blocked > 1.5) e.done = true; return false;
}

