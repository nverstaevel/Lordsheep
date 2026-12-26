/* ================= v277 : la glissade du matin =================
   Là-haut, quand la neige est encore dure, un petit bouquetin s'assoit et se laisse glisser jusqu'en bas. Puis il remonte. Un autre a vu. Bientôt ils sont deux. */
class GlissadeDuMatin extends Systeme {
  t = 8;
  st = {};

  constructor() {
    super('GLS');
  }

  recommencer() {
    this.t = 8;
    this.st = {};
  }

  vivre(dt) {
    if (!enContemplation() || relief.play || !ruisseauxVivants.X.length) return;
    if ((this.t -= dt) > 0) return;
    this.t = 2.5;
    const J = ruisseauxVivants.X.filter(x => x.gl);
    if (J.length > 1) return;
    for (const x of ruisseauxVivants.X) {
      if (
        x.gl ||
        x.k >= 0 ||
        (ruisseauxVivants.duel && (ruisseauxVivants.duel.a === x || ruisseauxVivants.duel.b === x)) ||
        x.st === 'fuite' ||
        x.st === 'rest' ||
        !(x.mom || x.sc < 0.9)
      )
        continue;
      const e = x.p.dot(directionDuSoleil);
      if (e < 0.02 || e > 0.85 || (Horloge.montee(x) < 0 && !x.gr) || !glNeige(x.p)) continue;
      if (Math.random() > (x.gr ? 1 : J.length ? 0.8 : 0.4)) continue;
      const b = glPente(x);
      if (!b) continue;
      x.gl = { a: x.p.clone(), b, k: 0, v: 0.12, st: 'elan', t: rnd(0.8, 1.8), n: x.gr || 0 };
      x.gr = 0;
      break;
    }
  }

  avancer(x, dt) {
    const G = x.gl;
    if (!G) return 0;
    if (G.st === 'elan') {
      if ((G.t -= dt) <= 0) G.st = 'va';
      _gl1.copy(G.b).sub(G.a);
      _gl1.addScaledVector(x.p, -_gl1.dot(x.p)).normalize();
      x.head.lerp(_gl1, Math.min(1, dt * 6)).normalize();
      x.up = 0.25 * Math.max(0, G.t);
      x.y = Planete.rayonDuSol(x.p);
      return 1;
    }
    if (G.st === 'va') {
      G.v = Math.min(1.1, G.v + dt * 0.9);
      G.k += dt * G.v;
      const k = Math.min(1, G.k);
      x.p.copy(G.a).lerp(G.b, k).normalize();
      x.y = Planete.rayonDuSol(x.p) - 0.012 * x.sc;
      x.pit = -0.62;
      x.up = 0;
      x.moving = 1;
      if (x.p.dot(contemplation.vc) > 0.96 && Math.random() < dt * 14)
        lancerGerbe(0, x.p, ['#ffffff', '#e4eefa'], 2, 0.3, 0.8, 0.6, 0.028, 3);
      if (k >= 1) {
        G.st = 'fini';
        G.t = 1.3;
        this.st.n = (this.st.n || 0) + 1;
        quatreBois.noter('glissade', x.p, 260);
      }
      return 1;
    }
    x.pit *= Math.max(0, 1 - dt * 4);
    x.y = Planete.rayonDuSol(x.p);
    x.moving = 0;
    if ((G.t -= dt) <= 0) {
      const a = G.a;
      x.gl = null;
      x.glc = this.st.n > 0 && G.n < 2 ? 0 : 30;
      if (G.n < 2) {
        x.st = 'go';
        x.g = a.clone();
        x.gn = 0;
        x.gr = G.n + 1;
      }
    }
    return 1;
  }
}
const glissadeDuMatin = new GlissadeDuMatin();
const _gl1 = new V3(),
  _gl2 = new V3();
/* une pente enneigée qui descend tout droit, à quelques pas */
function glPente(x) {
  let b = null,
    bs = 0.045;
  const h0 = Planete.altitude(x.p);
  if (h0 < 0.12) return null;
  for (let i = 0; i < 18; i++) {
    const a = i * 0.349,
      q = Sphere.decaler(x.p, 0.05, a, _gl1),
      h = Planete.altitude(q);
    if (h0 - h < bs || h < 0.075 || Planete.estMouille(q, 0.006)) continue;
    let ok = 1,
      p = h0;
    for (let j = 1; j < 6 && ok; j++) {
      const m = Sphere.decaler(x.p, 0.01 * j, a, _gl2),
        y = Planete.altitude(m);
      if (
        y > p + 0.002 ||
        relief.S.some(t => t.p.dot(m) > Math.cos(0.012)) ||
        relief.B.some(t => t.p.dot(m) > Math.cos(0.015)) ||
        ruisseauxVivants.X.some(o => o !== x && o.p.dot(m) > Math.cos(0.016))
      )
        ok = 0;
      p = y;
    }
    if (ok) {
      bs = h0 - h;
      b = q.clone();
    }
  }
  return b;
}
const glNeige = p =>
  Planete.estEnneige(p) || (Planete.altitude(p) > 0.2 && (ecosysteme.si === 0 || ecosysteme.si === 3 || ecosysteme.snow > 0.3));

glissadeDuMatin.brancher();
