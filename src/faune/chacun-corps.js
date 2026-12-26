/* ================= v244 : chacun a son corps =================
   Deux bêtes ne se traversent plus : elles se décalent, doucement, la plus légère un peu plus. Un tronc ou un rocher, on en fait le tour. */
class ChacunSonCorps extends Systeme {
  on = 1;
  t = 0;
  n = 0;
  X = [];

  constructor() {
    super('CHV');
  }

  vivre(dt) {
    if (!this.on || relief.play || !enContemplation() || (this.t -= dt) > 0) return;
    this.t = 0.1;
    const A = this.X;
    A.length = 0;
    const met = (k, L, ok) => {
        for (const e of L)
          if (e.p && !e.dead && !(e.adieu > 0) && !e.held && ok(e) && e.p.dot(contemplation.vc) > 0.8)
            A.push([e, CHVR[k] * 0.05 * (e.lamb || e.fa || e.kit || e.pup ? 0.55 : 1), k]);
      },
      oui = () => true;
    met('sheep', betes.flock, oui);
    met('deer', contemplation.walkers, e => e.kind === 'deer');
    met('camel', contemplation.walkers, e => e.kind === 'camel');
    met('wolf', betes.wolves, e => !e.moving || betes.pack.st === 'rest');
    met('fox', betes.foxes, e => e.st !== 'pounce' && e.st !== 'chase' && !e.tan);
    met('boar', betesDesPays.boars, oui);
    met('rabbit', lapins, e => e.alive);
    met('hog', betes.hogs, oui);
    met('bear', betes.bears, e => e.st !== 'den' && e.st !== 'sleep');
    for (let i = 0; i < A.length; i++) {
      const [e, r] = A[i];
      for (let j = 0; j < i; j++) {
        const [o, s] = A[j],
          m = (r + s) * 0.92,
          x = e.p.x - o.p.x,
          y = e.p.y - o.p.y,
          z = e.p.z - o.p.z,
          d2 = x * x + y * y + z * z;
        if (d2 > m * m || e.mom === o || o.mom === e || chLie(e, o)) continue;
        const g = m - Math.sqrt(d2);
        this.n++;
        _cvB.copy(e.p);
        e.ecarterLesAutres(o.p, g, s / (r + s));
        o.ecarterLesAutres(_cvB, g, r / (r + s));
      }
    }
    if ((this.d = (this.d || 0) + 1) % 3) return;
    const c = contemplation.vc;
    for (const [L, w] of [[arbres, 0.0042], [rochers, 0.0085], ...plTroncs()])
      for (const t of L) {
        if (t.dead || t.amt < 1 || t.p.dot(c) < 0.93) continue;
        for (const [e, r, k] of A) {
          if (k === 'rabbit' || e.cra || e.cax || e.z3) continue;
          const m = w + r * 0.42,
            d = e.p.distanceTo(t.p);
          if (d < m) e.ecarterLesAutres(t.p, m - d, 1);
        }
      }
  }
}
const chacunSonCorps = new ChacunSonCorps();
const _cvA = new V3(),
  CHVR = { sheep: 0.19, deer: 0.2, camel: 0.25, wolf: 0.15, fox: 0.11, boar: 0.17, bear: 0.25, rabbit: 0.06, hog: 0.055 };
const chLie = (a, b) => {
  for (const x of [a.cra, a.cax, a.z3, a.duel]) if (x && (x.o === b || x.b === b || x.a === b || x.e === b)) return true;
  for (const x of [b.cra, b.cax, b.z3, b.duel]) if (x && (x.o === a || x.b === a || x.a === a || x.e === a)) return true;
  return false;
};

const _cvB = new V3(),
  plTroncs = () => quatreBois.S.filter(s => s.I && s.p.dot(contemplation.vc) > 0.9).map(s => [s.I, s.k === 'bambou' ? 0.0018 : 0.005]);
chacunSonCorps.brancher();
