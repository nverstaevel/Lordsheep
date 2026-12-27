/* ================= v235 : les territoires =================
   Une forêt a des frontières que personne ne voit. Les loups et les renards en font le tour : ils sentent la borne, grattent la terre, la signent, repartent. L'ours griffe toujours les mêmes troncs.
   Un renard qui trouve la signature des loups encore fraîche fait demi-tour. Et à la mare, on ne boit pas tous ensemble : on attend son tour, assis un peu plus loin. */
class Territoires extends Systeme {
  on = 1;
  B = [];
  G = [];
  n = -1;
  t = 0;
  st = {};
  cd = 14;
  vu = {};

  constructor() {
    super('TRI');
  }

  recommencer() {
    this.n = -1;
    this.B = [];
    this.G = [];
    this.st = {};
    this.vu = {};
    this.cd = 14;
  }

  vivre(dt) {
    if (!this.on || !memoireDePlanete.on || relief.play) return;
    if (this.n < 0) {
      if ((this.t += dt) > 2.5) this.poser();
      return;
    }
    const pl = dt / 230;
    for (const b of this.B) b.f = Math.max(0, b.f - pl * (Planete.pleut(b.p) ? 3 : 1));
    if ((this.cd -= dt) <= 0) this.cd = this.tourner() ? rnd(16, 30) : 4;
  }

  dessiner() {
    trTer.count = trGri.count = 0;
    if (!this.on || relief.play || positionDeVue.d > 21) return;
    const nb = Planete.estEnneige(contemplation.vc);
    for (const b of this.B) {
      if (b.f < 0.04 || b.p.dot(contemplation.vc) < 0.8) continue;
      const s = Sphere.adoucir(0, 0.25, b.f);
      Dessin.repereEn(b.p, b.h, Planete.rayonDuSol(b.p) - 0.003 * (1 - s), 1.15 * (0.6 + 0.4 * s));
      _zM.scale(_zS.set(1, 0.3 + 0.7 * s, 1));
      Dessin.ajouter(trTer, _zM, _trK.setScalar(nb ? 1.15 : 1));
    }
    for (const g of this.G) {
      const t = g.t;
      if (t.dead || t.amt < 1.2 || t.p.dot(contemplation.vc) < 0.8) continue;
      const s = Dessin.hauteurDuTronc(t);
      _te2
        .copy(t.p)
        .addScaledVector(g.h, (0.0665 * s) / R)
        .normalize();
      Dessin.repereEn(_te2, g.h, Planete.rayonDuSol(t.p) + 0.27 * s, 0.95 * s);
      Dessin.ajouter(trGri, _zM);
    }
    for (const m of [trTer, trGri])
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    if (positionDeVue.d > 16) return;
    for (const b of this.B)
      if (b.f > 0.3 && b.p.dot(contemplation.vc) > 0.985)
        L.push({
          k: 'lieu',
          p: b.p,
          o: b,
          t: b.k === 'wolf' ? 'La terre grattée : ici commence le pays des loups' : 'Un renard est passé signer ici'
        });
    for (const g of this.G)
      if (!g.t.dead && g.t.p.dot(contemplation.vc) > 0.985)
        L.push({ k: 'lieu', p: g.t.p, o: g, t: 'L’ours griffe toujours le même arbre' });
  }

  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    if (p.dot(contemplation.vc) < 0.96 || this.vu[k] > caracteres.t) return;
    this.vu[k] = caracteres.t + 150;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  poser() {
    this.n = 1;
    this.B = [];
    this.G = [];
    const rn = hasardSeme(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 235),
      ok = q => Planete.convientAuxCerfs(q) && !Planete.estMouille(q, 0.02) && !Sphere.plusProche(rochers, q, 0.03, r => !r.dead),
      tour = (k, c, r, n, w) => {
        const a0 = rn() * TAU;
        for (let i = 0; i < n; i++) {
          const a = a0 + (i * TAU) / n;
          let b = null;
          for (let j = 0; j < 14 && !b; j++) {
            const q = Sphere.decaler(c, r * (0.75 + 0.5 * rn()), a + (rn() - 0.5) * 0.6, new V3());
            if (!ok(q)) continue;
            const t = Sphere.plusProche(arbres, q, 0.06, t => !t.dead && t.amt >= 1.2);
            if (t) {
              const s = Sphere.decaler(t.p, 0.028 + (0.02 * Dessin.hauteurDuTronc(t)) / 1, rn() * TAU, new V3());
              if (ok(s)) q.copy(s);
            }
            if (!this.B.some(x => Sphere.distance(x.p, q) < 0.06)) b = q;
          }
          if (b && this.B.length < TRN_) this.B.push({ k, c, w, p: b, h: Sphere.capTire(b, rn), f: rn(), i });
        }
      };
    if (betes.pack) tour('wolf', betes.pack.home, 0.27, 9, 0);
    betes.foxes
      .filter(f => !f.kit)
      .slice(0, 5)
      .forEach(f => tour('fox', f.hc || f.p.clone(), 0.15, 5, f.me ? f.me.id : 0));
    /* les arbres de l'ours */
    for (const b of betes.bears) {
      if (b.mere) continue;
      const T = arbres.filter(t => !t.dead && t.amt >= 1.2 && t.p.dot(b.p) > Math.cos(0.6)).sort((x, y) => y.p.dot(b.p) - x.p.dot(b.p));
      for (let i = 0; i < T.length && this.G.length < 12; i += 2 + Math.floor(rn() * 3))
        if (!this.G.some(g => Sphere.distance(g.t.p, T[i].p) < 0.05))
          this.G.push({ t: T[i], h: Sphere.capTire(T[i].p, rn), f: 0.5 + 0.5 * rn() });
    }
  }

  /* faire le tour : la borne la plus oubliée, pas trop loin */
  tourner() {
    const L = [];
    const P = betes.pack;
    if (P && P.st === 'rest')
      for (const w of betes.wolves.slice(0, 2)) if (!w.pup && !w.cra && estLibrePourUneEnvie('wolf', w)) L.push(['wolf', w]);
    for (const f of betes.foxes) if (!f.kit && !f.cra && !f.et && estLibrePourUneEnvie('fox', f)) L.push(['fox', f]);
    for (const [k, e] of L.sort(() => Math.random() - 0.5)) {
      if (e.p.dot(contemplation.vc) < 0.55) continue;
      let b = null,
        bs = 0.72;
      for (const x of this.B) {
        const a = Sphere.distance(x.p, e.p);
        if (a > 0.19 || (x.k === 'wolf' && k === 'fox' && x.f < 0.55)) continue;
        const s = x.f + a * 1.2 + (x.k !== k ? 0.1 : 0);
        if (s < bs) {
          bs = s;
          b = x;
        }
      }
      if (!b) continue;
      if (lancerEnvie(k, e, 'borne', { lieu: b.p, bo: b })) return 1;
    }
    return 0;
  }

  /* chacun son tour à la mare : pas plus de deux familles à la fois */
  tourDeau(e, J, dt) {
    if (J.st !== 'va' || J.at > 15 || !this.on) return false;
    const d = Sphere.distance(e.p, grandEte.c);
    if (!trFaim(J) || partageDeLEau.passeOutre(J) || d > grandEte.reveiller() + 0.115 || d < grandEte.reveiller() + 0.05) return false;
    if (!J.at) partageDeLEau.st.attentes++;
    J.at = (J.at || 0) + dt;
    e.moving = 0;
    if (J.kd === 'rabbit') e.job = 0;
    e.st = J.kd === 'fox' ? 'sit' : J.kd === 'boar' ? 'root' : 'stand';
    Animal.orienter(e, grandEte.c, Math.min(1, dt * 3));
    if (J.at > 3 && !J.dit) {
      J.dit = 1;
      this.noterVu('trtour', e.p);
    }
    return true;
  }
}
const territoires = new Territoires();
const _trK = new THREE.Color(),
  _te1 = new V3(),
  _te2 = new V3(),
  TRN_ = SUR_TELEPHONE ? 26 : 44;
/* une borne : la terre grattée, une tache sombre ; un tronc griffé */
const trTer = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.05, 10, 4), '#5d4129', Forme.place(0, -0.003, 0, 1, 0.12, 0.72)],
    ...[-1, 0, 1].flatMap(i => [
      [Forme.boite(0.007, 0.006, 0.062), '#3c281a', Forme.place(i * 0.017, 0.004, -0.012, 1, 1, 1, 0, i * 0.16)],
      [Forme.sphere(0.011, 6, 4), '#7a5a3a', Forme.place(i * 0.02, 0.004, -0.052 - 0.006 * (i & 1), 1.2, 0.6, 1)]
    ])
  ]),
  TRN_,
  0.002
);
const trGri = Forme.enNombre(
  Forme.assembler(
    [-1.5, -0.5, 0.5, 1.5].flatMap(i => [
      [
        Forme.boite(0.0085, 0.17 + 0.03 * (1 - Math.abs(i)), 0.006),
        '#f0d3a4',
        Forme.place(i * 0.02 + 0.006, -0.004 * Math.abs(i), 0, 1, 1, 1, 0, 0, 0.1)
      ],
      [Forme.boite(0.0035, 0.15, 0.0075), '#8a5a34', Forme.place(i * 0.02, -0.004 * Math.abs(i), 0, 1, 1, 1, 0, 0, 0.1)]
    ])
  ),
  12
);

/* sentir, se retourner, gratter, signer. Le renard devant une borne de loup, lui, s'en va */
function triBorneQ(k, e, c, dt, q, va, face) {
  const b = c.bo,
    t = c.t;
  if (!va(b.p, 0.02)) {
    q.h = 0.5 + 0.15 * Math.sin(t * 5);
    q.y = 0.25 * Math.sin(t * 2.6);
    return false;
  }
  if (!e.cra) return true;
  if (t < 3) {
    face(b.p);
    q.h = 1.25 + 0.09 * Math.sin(t * 11);
    return false;
  }
  if (k === 'fox' && b.k === 'wolf') {
    if (!c.pe) {
      c.pe = 1;
      territoires.noterVu('trdemi', e.p);
      e.cra = null;
      lancerEnvie(k, e, 'mefie', { lieu: b.p }) || finirEnvie(e);
    }
    return true;
  }
  if (t < 4.6) {
    _te1.copy(e.p).multiplyScalar(2).sub(b.p).normalize();
    face(_te1);
    q.h = -0.1;
    return false;
  }
  if (t < 6.2) {
    q.h = -0.15;
    q.tp = 1.1;
    q.y = 0.4 * Math.sin(t * 1.3);
    return false;
  }
  if (t < 8.4) {
    q.h = -0.05;
    q.y = 0.2;
    if (e.rg) ((e.rg.a = Math.max(e.rg.a, 0.55)), (e.rg.ph += dt * 13));
    if (Math.random() < dt * 12) lancerGerbe(0, b.p, ['#7a5a3a', '#5d4129'], 1, 0.5, 0.9, 0.6, 0.018, 3);
    return false;
  }
  b.f = 1;
  b.h.copy(e.head).addScaledVector(b.p, -e.head.dot(b.p)).normalize();
  territoires.noterVu('trborne', b.p);
  return true;
}
Object.assign(CAD_, { borne: 17 });
Object.assign(CADIT, { borne: 'fait le tour de son territoire' });

territoires.brancher();
