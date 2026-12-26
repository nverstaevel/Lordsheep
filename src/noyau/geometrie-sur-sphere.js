/* ---------- Géométrie sur la sphère ---------- */
const _b1 = new V3(),
  _b2 = new V3();

function tangentAt(p, b, out) {
  Sphere.repere(p);
  return out.copy(_b1).multiplyScalar(-Math.sin(b)).addScaledVector(_b2, Math.cos(b));
}

function toward(center, from, ang) {
  const d = new V3().copy(from).addScaledVector(center, -center.dot(from));
  if (d.lengthSq() < 1e-9) d.copy(Sphere.capAuHasard(center));
  d.normalize();
  return new V3().copy(center).multiplyScalar(Math.cos(ang)).addScaledVector(d, Math.sin(ang)).normalize();
}

const _d = new V3(),
  _q = new V3(),
  _k = new V3(),
  _a = new V3();
const ROTC = [0, 0.4, 0.8, 1.2, 1.6, 2.1, -0.4, -0.8, -1.2, -1.6, -2.1];
// La nuit, chaque mouton entre par l'avant de la bergerie et se couche à sa place sur la paille (au lieu de se figer contre le mur du fond).
function barnSettle(s, c, dt, sp) {
  if (!c.door) return;
  if (!s.slot || s.slotC !== c) {
    /* une place sur le plancher (rayon ≤ .06), loin de la mangeoire et des poteaux */
    let a = (s.id * 2.39996) % TAU;
    const r = 0.012 + ((s.id * 7) % 5) * 0.012;
    for (let i = 0; i < 6; i++, a += 1.05) {
      s.slot = Sphere.decaler(c.p, r, a, new V3());
      if (!c.manger || s.slot.dot(c.manger) < Math.cos(0.03)) break;
    }
    s.slotC = c;
    s.slotOk = 0;
    s.done = false;
  }
  if (s.slotOk) return;
  const dc = Math.acos(clamp(s.p.dot(c.p), -1, 1)),
    front = s.p.dot(c.door) >= c.p.dot(c.door) - 0.0004;
  const tg = dc > 0.07 && !front ? c.door : s.slot;
  const ok = Animal.marcherVers(s, tg, sp * 0.6, dt, () => true);
  if (tg === s.slot && (ok || (s.done && s.p.dot(s.slot) > Math.cos(0.03)))) s.slotOk = 1;
  s.done = false;
}
