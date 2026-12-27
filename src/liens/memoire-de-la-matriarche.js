/* ================= v397 : la mémoire de la matriarche =================
   Elle connaît des lieux que les jeunes n'ont jamais vus : la mare qui tient encore quand tout est sec, l'arbre qui donne chaque année.
   Quand la soif vient, elle s'arrête, lève la trompe, puis part sans hésiter, et tous suivent en file. Ceux qui ont fait le chemin avec elle le connaissent à leur tour ;
   le jour où elle passe sa place, la suivante n'emmène la famille qu'aux endroits où elle est déjà allée. */
class MemoireDeLaMatriarche extends Systeme {
  on = 1;
  t = 25;
  X = null;
  st = { departs: 0, arrivees: 0, appris: 0, decouvertes: 0, oublies: 0 };

  constructor() {
    super('MTR');
  }

  recommencer() {
    this.t = 25;
    this.X = null;
    for (const k in this.st) this.st[k] = 0;
  }

  static lieux() {
    const m = memoireDePlanete.m;
    return m ? (m.MT = m.MT || []) : [];
  }

  /* ce que sait celle qui mène */
  static connus(e) {
    return MemoireDeLaMatriarche.lieux().filter(l => !e.me || l.s.includes(e.me.id));
  }

  vivre(dt) {
    const G = savaneEtLagune.on && savaneEtLagune.G;
    if (relief.play || !memoireDePlanete.on || !memoireDePlanete.m || !G || !G.M[0]) return;
    if (this.X) return this.suivre(G, dt);
    if ((this.t -= dt) > 0) return;
    this.t = 8;
    const L = MemoireDeLaMatriarche.lieux(),
      M0 = G.M[0];
    if (!L.length) return this.semer(G);
    if (G.st !== 'broute' || G.R || Horloge.faitNuit(M0.p) || G.cd > 0) return;
    this.oublier(G);
    const sec = clSec('savane') > 0.25,
      p = this.choisir(M0, sec && G.soif > 0.35 ? 'eau' : Math.random() < 0.4 ? 'arbre' : null);
    if (!p) return;
    /* d'abord, elle s'en souvient */
    if (!estLibrePourUnMouvement('eleph', M0, 1.5)) return;
    const c = lancerMouvement('eleph', M0, 'memoire', { m: p, d: 7, et: 'flaire' });
    if (!c) return;
    this.X = { l: p, p: depuisTroisNombres(p.p), ph: 0, t: 0 };
    this.st.departs++;
  }

  /* au tout début, elle a déjà une longue vie derrière elle */
  semer(G) {
    const L = MemoireDeLaMatriarche.lieux(),
      s = G.M.filter(e => !e.petit && e.me)
        .slice(0, 1)
        .map(e => e.me.id);
    if (!s.length) return;
    if (mareDeSaison.N) L.push({ k: 'eau', p: enTroisNombres(Sphere.decaler(mareDeSaison.N.c, 0.075, 0.6, new V3())), s: s.slice() });
    for (const t of arbres
      .filter(
        t =>
          t.amt > 1.6 &&
          !t.dead &&
          Planete.convientAuxElephants(t.p) &&
          Sphere.distance(t.p, G.c) < 0.42 &&
          MemoireDeLaMatriarche.chemin(G.c, t.p)
      )
      .sort((a, b) => b.amt - a.amt)
      .slice(0, 2))
      L.push({ k: 'arbre', p: enTroisNombres(t.p), s: s.slice() });
    memoireDePlanete.sale = 1;
  }

  /* un chemin que des éléphants peuvent suivre */
  static chemin(a, b) {
    let non = 0;
    for (let i = 1; i < 16; i++)
      if (
        !Planete.convientAuxElephants(
          _mtA
            .copy(a)
            .lerp(b, i / 16)
            .normalize()
        )
      )
        non++;
    return non < 2;
  }

  choisir(e, k) {
    const L = MemoireDeLaMatriarche.connus(e).filter(l => {
      const d = Sphere.distance(depuisTroisNombres(l.p), e.p);
      return l.k === k && d > 0.14 && d < 0.6 && MemoireDeLaMatriarche.chemin(e.p, depuisTroisNombres(l.p));
    });
    return L.length ? pick(L) : null;
  }

  /* un lieu que plus personne ne connaît n'est plus un lieu de la famille */
  oublier(G) {
    const L = MemoireDeLaMatriarche.lieux(),
      ici = new Set(G.M.filter(e => e.me).map(e => e.me.id));
    for (let i = L.length - 1; i >= 0; i--)
      if (!L[i].s.some(id => ici.has(id))) {
        L.splice(i, 1);
        this.st.oublies++;
      }
  }

  suivre(G, dt) {
    const X = this.X,
      M0 = G.M[0];
    X.t += dt;
    if (!X.ph) {
      if (M0.cax && M0.cax.k === 'memoire') return;
      if (X.t < 3 || G.st !== 'broute') return (this.X = null);
      G.suite = 'broute';
      G.mnV = null;
      G.tg = Sphere.decalerVers(X.p, _mtA.copy(M0.p).sub(X.p), 0.058);
      if (!Planete.convientAuxElephants(G.tg)) G.tg = X.p.clone();
      M0.stall = 0;
      G.st = 'marche';
      G.t = 80;
      X.ph = 1;
      X.t = 0;
      return;
    }
    if (X.ph === 1) {
      if (G.st === 'marche') return;
      if (Sphere.distance(M0.p, X.p) > 0.13) return (this.X = null);
      X.ph = 2;
      X.t = 0;
      this.st.arrivees++;
      if (G.st === 'broute') G.t = Math.max(G.t, 26);
      if (X.l.k === 'eau') G.soif = 0;
      this.apprendre(G, X.l);
      this.decouvrir(G);
      return;
    }
    /* arrivés : chacun trouve sa place autour */
    if (X.t > 22 || G.st !== 'broute') return (this.X = null);
    for (const e of G.M) if (!e.mtF && e.cax && e.cax.k !== 'memoire') finirMouvement(e);
    for (const e of G.M)
      if (!e.mtF && Sphere.distance(e.p, X.p) < 0.2 && estLibrePourUnMouvement('eleph', e, 1.2)) {
        const n = e.i || 0,
          q = Sphere.decaler(X.p, e.petit ? 0.05 : 0.068, n * 1.05 + 0.4, new V3());
        if (Planete.convientAuxElephants(q) && lancerMouvement('eleph', e, 'memoire', { m: X.l, g: q, au: X.p, d: 15, et: X.l.k }))
          e.mtF = 60;
      }
    for (const e of G.M) if (e.mtF) e.mtF = Math.max(0, e.mtF - dt);
  }

  apprendre(G, l) {
    for (const e of G.M)
      if (e.me && !l.s.includes(e.me.id)) {
        l.s.push(e.me.id);
        this.st.appris++;
      }
    memoireDePlanete.sale = 1;
  }

  /* et parfois, la famille retient un arbre de plus */
  decouvrir(G) {
    const L = MemoireDeLaMatriarche.lieux();
    if (L.length >= 5) return;
    const t = Sphere.plusProche(
      arbres,
      G.M[0].p,
      0.3,
      t => t.amt > 1.6 && !t.dead && Planete.convientAuxElephants(t.p) && !L.some(l => Sphere.distance(depuisTroisNombres(l.p), t.p) < 0.1)
    );
    if (!t) return;
    L.push({ k: 'arbre', p: enTroisNombres(t.p), s: G.M.filter(e => e.me).map(e => e.me.id) });
    this.st.decouvertes++;
  }

  tenir(k, e, c, dt, { aller, tourner, poser, v }) {
    c.te = (c.te || 0) + dt;
    if (c.et === 'flaire') {
      c.ph = 1;
      tourner(depuisTroisNombres(c.m.p));
      poser(-0.42 + 0.05 * Math.sin(c.te * 1.6), 0.5 * Math.sin(c.te * 0.9) * (c.te < 4 ? 1 : 0), 0);
      return c.te < 6.5;
    }
    if (!c.la) {
      c.la = aller(c.g, v) || Sphere.distance(e.p, c.g) < 0.012 || c.te > 14;
      if (c.la) c.te = 0;
      return true;
    }
    c.ph = 1;
    tourner(c.au);
    /* à l'eau la trompe descend, sous l'arbre elle monte */
    if (c.et === 'eau') poser(c.te % 5 < 3 ? 0.75 : -0.12, 0, 0);
    else poser(c.te % 6 < 3.4 ? -0.45 : 0.3, 0.2 * Math.sin(c.te), 0);
    return c.te < 13;
  }

  relire(L) {
    for (const o of L) {
      const c = o.o && o.o.cax;
      if (!c || c.k !== 'memoire') continue;
      o.t =
        c.et === 'flaire'
          ? c.m.k === 'eau'
            ? 'La plus vieille se souvient d’une mare, très loin d’ici'
            : 'La plus vieille se souvient d’un arbre'
          : c.et === 'eau'
            ? 'L’eau était bien là où elle l’avait laissée'
            : 'C’est l’arbre des bonnes années. Les petits s’en souviendront';
    }
  }
}
const memoireDeLaMatriarche = new MemoireDeLaMatriarche();
const _mtA = new V3();
Membres.ENVIES.memoire = () => memoireDeLaMatriarche;
Object.assign(CAD_, { memoire: 40 });
Object.assign(CXD, { memoire: 40 });
Object.assign(CADIT, { memoire: 'se souvient' });
memoireDeLaMatriarche.brancher();
