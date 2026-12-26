/* ================= v236 : les vieux jours =================
   Le troupeau règle son pas sur le plus vieux. Quand il se couche, quelqu'un reste. Et le jour où il ne se relève pas, sa place reste libre : on broute autour, on ne marche pas dessus,
   et celui qui était toujours avec lui revient s'y coucher, un soir, puis un autre. Le printemps finit par y mettre des fleurs. */
class VieuxJours extends Systeme {
  on = 1;
  L = [];
  t = 0;
  st = {};
  vu = new WeakSet();
  G = new Map();
  n = 0;
  dit = {};

  constructor() {
    super('VID');
  }

  recommencer() {
    this.L = [];
    this.st = {};
    this.dit = {};
    this.vu = new WeakSet();
    this.n = 0;
  }

  vivre(dt) {
    if (!this.on || !memoireDePlanete.on || relief.play || !enContemplation()) return;
    this.n += dt;
    for (const l of this.L) {
      l.t += dt;
      l.cd -= dt;
    }
    if (this.L.length && this.L[0].t > this.L[0].fin) this.L.shift();
    if ((this.t -= dt) > 0) return;
    this.t = 0.8;
    for (const [k, M] of [
      ['sheep', betes.flock],
      ['deer', contemplation.walkers],
      ['wolf', betes.wolves]
    ])
      for (const e of M)
        if (e.adieu > 0 && !this.vu.has(e)) {
          this.vu.add(e);
          if (k !== 'deer' || e.kind === 'deer') this.place(k, e);
        }
    for (const l of this.L) {
      if (l.t < 24 || l.cd > 0) continue;
      l.cd = 9;
      const M = l.k === 'sheep' ? betes.flock : l.k === 'wolf' ? betes.wolves : contemplation.walkers,
        e = M.find(x => x.me && x.me.id === l.me && !x.adieu);
      if (
        !e ||
        e.p.dot(contemplation.vc) < 0.6 ||
        Sphere.distance(e.p, l.p) > 0.3 ||
        e.p.dot(directionDuSoleil) > 0.85 ||
        (e.p.dot(directionDuSoleil) < 0.25 && Horloge.montee(e) < 0) ||
        !caLibre(l.k, e) ||
        e.cra
      )
        continue;
      const ok = MOUVEMENTS[l.k].ok(e),
        q = Sphere.decaler(l.p, 0.05, ((l.es = (l.es || 0) + 1) * 2.4 + 1) % TAU, new V3());
      if (!ok(q)) continue;
      const c = caLance(l.k, e, 'place', { p: q, lieu: l.p });
      if (c) {
        l.nb++;
        l.cd = 55;
        if (l.nb === 1 && l.n && e.me)
          memoireDePlanete.noter('🌾', `${e.me.n} est revenu${meE(e.me)} se coucher à côté de la place ${meDe(l.n)}.`, e.me);
      }
    }
  }

  raconter(L) {
    if (positionDeVue.d > 16) return;
    for (const l of this.L)
      if (l.t > 18 && l.n && l.p.dot(contemplation.vc) > 0.985)
        L.push({ k: 'lieu', p: l.p, o: l, t: `C’était la place ${meDe(l.n)}. Personne ne s’y couche` });
  }

  noterVu(k, p) {
    if (this.st0 !== k + (caracteres.t | 0)) {
      this.st0 = k + (caracteres.t | 0);
      this.st[k] = (this.st[k] || 0) + 1;
    }
    if (p.dot(contemplation.vc) < 0.955 || this.dit[k] > caracteres.t) return;
    this.dit[k] = caracteres.t + 170;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  /* l'allure du groupe : on ralentit si le vieux est derrière */
  avancer(e, G, v) {
    if (!this.on || !G || !G.M) return v;
    let o = G.vx;
    if (!o || o.dead || (G.vt || 0) < this.n - 4) {
      G.vt = this.n;
      o = null;
      for (const x of G.M) if (x.vag > 0.4 && !x.dead && (!o || x.vag > o.vag)) o = x;
      G.vx = o;
    }
    if (!o || o === e) return v;
    const a = Sphere.distance(o.p, e.p);
    if (a > 0.6) return v;
    if (a > 0.13 && !(o.al > 0)) this.noterVu('vdpas', e.p);
    return v * lerp(1, 0.56, Sphere.adoucir(0.07, 0.2, a) * o.vag);
  }

  /* une place vide pousse doucement ceux qui passent */
  ecarter(e, D) {
    if (!this.L.length) return;
    for (const l of this.L) {
      if (l.me === (e.me && e.me.id)) continue;
      const a = Sphere.distance(l.p, e.p);
      if (a < 0.062) {
        _vdA.copy(e.p).sub(l.p).addScaledVector(e.p, -e.p.dot(_vdA));
        if (_vdA.lengthSq() > 1e-10) D.addScaledVector(_vdA.normalize(), 2.2 * (1 - a / 0.062));
      }
    }
  }

  place(k, e) {
    const i = e.me,
      am = i && (i.am || [])[0],
      ami =
        am !== undefined && caGroupe(k, e).some(x => x !== e && x.me && x.me.id === am)
          ? am
          : (caGroupe(k, e).find(x => x !== e && x.me) || { me: {} }).me.id;
    this.L.push({ p: e.p.clone(), k, me: ami, n: i ? i.n : null, s: i && i.s, t: 0, an: memoireDePlanete.m.an, fin: 150, nb: 0, cd: 30 });
    if (this.L.length > 5) this.L.shift();
  }
}
const vieuxJours = new VieuxJours();
const _vdA = new V3();

function vidPlaceQ(k, e, c, dt, q, va, face) {
  const t = c.t;
  if (!va(c.p, 0.015, MOUVEMENTS[k].v * 0.7)) {
    q.h = 0.25;
    return false;
  }
  if (!e.cra) return true;
  face(c.lieu);
  if (t < 3.5) {
    q.h = 0.9 + 0.08 * Math.sin(t * 5);
    return false;
  }
  if (k !== 'fox') {
    e.st = 'rest';
    q.f = 1;
  }
  q.h = 0.35;
  q.y = 0.12 * Math.sin(t * 0.3);
  if (t > 6 && !c.vv) {
    c.vv = 1;
    vieuxJours.noterVu('vdplace', e.p);
  }
  return t > c.d;
}
Object.assign(CAD_, { place: 26 });
Object.assign(CADIT, { place: 'est revenu se coucher près d’une place vide' });
vieuxJours.brancher();
