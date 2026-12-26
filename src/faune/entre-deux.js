/* ================= v308 : les petits gestes entre deux =================
   Avant de partir on lève la tête, on regarde où l'on va, on passe son poids d'une patte à l'autre ; parfois on fait trois pas, on s'arrête, on se retourne, et on repart.
   Avant de brouter on flaire. Avant de se coucher on fait le tour de sa place. Et un geste n'attend plus que l'autre soit fini : il en sort. */
class EntreDeux extends Systeme {
  on = 1;
  L = [];
  st = { departs: 0, avis: 0, flaire: 0, places: 0, tours: 0 };

  constructor() {
    super('EDX');
  }

  recommencer() {
    for (const G of this.L) G.fini = 1;
    this.L = [];
  }

  /* une articulation va vers sa pose sans à-coup : elle s'élance et se pose, au lieu de sauter puis de traîner */
  static glisser(r, c, cible, w, dt) {
    const v = r.edv || (r.edv = { h: 0, y: 0, f: 0, g: 0, tp: 0 }),
      u = Math.exp(-w * dt),
      d = r[c] - cible,
      t = (v[c] + w * d) * dt;
    r[c] = cible + (d + t) * u;
    v[c] = (v[c] - w * t) * u;
  }

  tranquille(e, r) {
    if (e.wings || e.kind === 'peng' || !e.head || r.rn || e.cra || e.cax || e.duel || e.z3 || e.rnj || e.held || e.adieu || e.tan)
      return false;
    if (e.al > 0 || e.run > 0 || e.cap > 0 || e.chase > 0 || e.ram > 0 || e.k >= 0 || e.et || e.ot || e.pj || e.agT > 0 || e.cd < 0)
      return false;
    if (ENTRE_DEUX_PRESSE.has(e.st)) return false;
    return !(betes.pack && betes.pack.prey && betes.wolves.includes(e));
  }

  commencer(e, r, k, d) {
    r.ed = { e, k, t: 0, d, s: Math.random() < 0.5 ? -1 : 1, p: null, h: null };
    this.L.push(r.ed);
    return r.ed;
  }

  /* la pose voulue, juste avant qu'on la suive */
  nuancer(e, r, rdt, leg, q, sp) {
    if (!this.on || !(rdt > 0) || rdt > 0.2 || positionDeVue.d > 19 || leg < 0.05) {
      if (r.ed) this.finir(r);
      return q;
    }
    const h0 = r.edh ?? q.h ?? 0,
      f0 = r.edf ?? q.f ?? 0;
    r.edh = q.h || 0;
    r.edf = q.f || 0;
    let G = r.ed;
    if (G && !this.tranquille(e, r)) {
      this.finir(r);
      G = null;
    }
    if (sp < 0.006) r.edi = (r.edi || 0) + rdt;
    else {
      const long = r.edi > 1.6 && r.f < 0.4 && sp < 0.5;
      if (r.edi > 0) r.edi = Math.max(0, r.edi - rdt * 4);
      if (!G && long && !(r.edl > souffleVivant.value) && e.vp.dot(contemplation.vc) > 0.9 && this.tranquille(e, r)) {
        G = this.commencer(e, r, 'depart', rnd(0.5, 1.15));
        this.st.departs++;
      }
    }
    if (!G && r.edr > 0 && (r.edr -= rdt) <= 0 && sp > 0.02 && this.tranquille(e, r)) {
      G = this.commencer(e, r, 'avis', rnd(1.3, 2.4));
      this.st.avis++;
    }
    if (!G && sp < 0.02 && this.tranquille(e, r)) {
      if (r.edf > 0.7 && f0 < 0.3 && r.f < 0.3) {
        const chat = e.st === 'sleep' && betes.foxes.includes(e);
        G = this.commencer(e, r, chat ? 'tour' : 'place', chat ? 2.4 : rnd(0.9, 1.7));
        this.st[chat ? 'tours' : 'places']++;
      } else if (r.edh > 0.8 && h0 < 0.4 && r.h < 0.5) {
        G = this.commencer(e, r, 'flaire', rnd(0.7, 1.5));
        this.st.flaire++;
      }
    }
    if (!G) return q;
    G.t += rdt;
    if (G.t >= G.d) {
      this.finir(r);
      if (G.k === 'depart') {
        r.edl = souffleVivant.value + 6;
        if (Math.random() < 0.14) r.edr = rnd(0.7, 1.3);
      }
      return q;
    }
    return this.pose(G, r, q);
  }

  pose(G, r, q) {
    const u = G.t / G.d,
      s = G.s,
      o = Object.assign({}, q);
    if (G.k === 'depart') {
      /* un regard de côté, un regard devant, le poids qui bascule */
      o.h = -0.1;
      o.y = u < 0.45 ? 0.5 * s : 0.08 * s;
      o.f = 0;
    } else if (G.k === 'avis') {
      o.h = u < 0.75 ? -0.12 : 0;
      o.y = u < 0.75 ? 1.15 * s : 0;
      o.g = 0;
    } else if (G.k === 'flaire') {
      o.h = q.h * (0.66 + 0.04 * Math.sin(G.t * 15));
      o.y = 0.22 * s * Math.sin(G.t * 2.6);
    } else {
      /* on tasse l'herbe du museau avant de plier les pattes */
      o.f = G.k === 'tour' ? 0.22 : 0;
      o.h = 0.55 + 0.05 * Math.sin(G.t * 13);
      o.y = G.k === 'tour' ? 0.9 * s : 0.5 * s * Math.sin(G.t * 2.4);
      if (G.k === 'tour') r.a = Math.max(r.a, 0.26 * Math.sin(Math.PI * u));
      if (G.k === 'tour' && !enPause) r.ph += 0.09;
    }
    return o;
  }

  /* le poids recule, puis passe d'une patte à l'autre */
  balancer(G) {
    if (G.k !== 'depart') return;
    const u = Math.sin((Math.PI * G.t) / G.d);
    _roul += 0.035 * G.s * u;
    _tilt += 0.05 * u * (G.t < 0.6 * G.d ? -1 : 0.6);
  }

  finir(r) {
    if (r.ed) r.ed.fini = 1;
    r.ed = null;
  }

  /* qui hésite reste où il est ; qui fait sa place tourne sur lui-même */
  vivre(dt) {
    if (relief.play || !this.L.length) return;
    this.L = this.L.filter(G => !G.fini && G.e.rg && G.e.rg.ed === G);
    for (const G of this.L) {
      const e = G.e;
      if (G.k === 'flaire' || G.k === 'place') continue;
      if (!G.p || Sphere.distance(G.p, e.p) > 0.03) {
        G.p = e.p.clone();
        G.h = e.head.clone();
      }
      e.p.copy(G.p);
      if (G.k === 'tour') {
        _edA.crossVectors(e.p, G.h);
        G.h
          .multiplyScalar(Math.cos((G.s * dt * TAU) / 2.4))
          .addScaledVector(_edA, Math.sin((G.s * dt * TAU) / 2.4))
          .normalize();
      }
      e.head.copy(G.h);
      if (e.t > 0) e.t += dt;
      e.moving = 0;
    }
  }
}
const entreDeux = new EntreDeux();
const _edA = new V3(),
  ENTRE_DEUX_PRESSE = new Set([
    'flee',
    'fuite',
    'charge',
    'saut',
    'duel',
    'bond',
    'stalk',
    'pounce',
    'chase',
    'hunt',
    'eat',
    'swim',
    'nage',
    'fish',
    'stand'
  ]);
entreDeux.brancher();
