/* ================= v244 : chacun a son corps =================
   Deux bêtes ne se traversent plus : elles se décalent, doucement, la plus légère un peu plus. Un tronc ou un rocher, on en fait le tour. */
class ChacunSonCorps extends Systeme {
  on = 1;
  t = 0;
  n = 0;
  X = [];

  constructor() { super('CHV'); }

  vivre(dt) { if (!this.on || MT.play || !isCozy() || (this.t -= dt) > 0) return; this.t = .1; const A = this.X; A.length = 0; const met = (k, L, ok) => { for (const e of L) if (e.p && !e.dead && !(e.adieu > 0) && !e.held && ok(e) && e.p.dot(CZ.vc) > .8) A.push([e, CHVR[k] * .05 * (e.lamb || e.fa || e.kit || e.pup ? .55 : 1), k]); }, oui = () => true;
  met('sheep', Z2.flock, oui); met('deer', CZ.walkers, e => e.kind === 'deer'); met('camel', CZ.walkers, e => e.kind === 'camel'); met('wolf', Z2.wolves, e => !e.moving || Z2.pack.st === 'rest'); met('fox', Z2.foxes, e => e.st !== 'pounce' && e.st !== 'chase' && !e.tan); met('boar', Z3.boars, oui); met('rabbit', rabbits, e => e.alive); met('hog', Z2.hogs, oui); met('bear', Z2.bears, e => e.st !== 'den' && e.st !== 'sleep');
  for (let i = 0; i < A.length; i++) { const [e, r] = A[i]; for (let j = 0; j < i; j++) { const [o, s] = A[j], m = (r + s) * .92, x = e.p.x - o.p.x, y = e.p.y - o.p.y, z = e.p.z - o.p.z, d2 = x * x + y * y + z * z; if (d2 > m * m || e.mom === o || o.mom === e || chLie(e, o)) continue; const g = m - Math.sqrt(d2); this.n++; _cvB.copy(e.p); chPousse(e, o.p, g, s / (r + s)); chPousse(o, _cvB, g, r / (r + s)); } }
  if ((this.d = (this.d || 0) + 1) % 3) return; const c = CZ.vc; for (const [L, w] of [[trees, .0042], [rocks, .0085], ...plTroncs()]) for (const t of L) { if (t.dead || t.amt < 1 || t.p.dot(c) < .93) continue; for (const [e, r, k] of A) { if (k === 'rabbit' || e.cra || e.cax || e.z3) continue; const m = w + r * .42, d = e.p.distanceTo(t.p); if (d < m) chPousse(e, t.p, m - d, 1); } } }
}
const CHV = new ChacunSonCorps();
const _cvA = new V3(), CHVR = { sheep: .19, deer: .2, camel: .25, wolf: .15, fox: .11, boar: .17, bear: .25, rabbit: .06, hog: .055 };
const chLie = (a, b) => { for (const x of [a.cra, a.cax, a.z3, a.duel]) if (x && (x.o === b || x.b === b || x.a === b || x.e === b)) return true; for (const x of [b.cra, b.cax, b.z3, b.duel]) if (x && (x.o === a || x.b === a || x.a === a || x.e === a)) return true; return false; };
function chPousse(e, o, m, k, eau) { _cvA.copy(e.p).sub(o); _cvA.addScaledVector(e.p, -e.p.dot(_cvA)); let l = _cvA.length(); if (l < 1e-5) { _cvA.copy(tgFixe(e.p)); l = 1; } _cvA.multiplyScalar(Math.min(m, .0011) * k / l).add(e.p).normalize(); if (H(_cvA) > LAND) e.p.copy(_cvA); }
 
const _cvB = new V3(), plTroncs = () => PLB.S.filter(s => s.I && s.p.dot(CZ.vc) > .9).map(s => [s.I, s.k === 'bambou' ? .0018 : .005]);
CHV.brancher();
