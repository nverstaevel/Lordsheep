/* ================= v207 : le fil d'une vie =================
   Suivre quelqu'un, vraiment : le soir les siens viennent contre lui ; la visite d'après commence près de lui ; et quand il s'endort pour de bon, on reste un moment, puis on suit son petit. */
class FilDUneVie extends Systeme {
  t = 0;
  id = null;
  re = null;
  p = null;
  at = 0;
  he = null;
  cd = 25;
  an = null;
  n = 0;
  lu = 0;
  st = {};

  constructor() {
    super('FIL');
  }

  recommencer() {
    this.id = null;
    this.at = 0;
    this.he = null;
    this.cd = 25;
  }

  vivre(dt) {
    if (!memoireDePlanete.on || relief.play || !enContemplation()) return;
    this.cd -= dt;
    if (this.at > 0 && (this.at -= dt) <= 0) {
      const h = this.he;
      this.he = null;
      if (h && h.me && !confortDeVue.fol && contemplation.idle > 2) {
        filVa(h);
        this.noter('filrelais', h.p);
      }
    }
    if ((this.t -= dt) > 0) return;
    this.t = 0.6;
    const e = confortDeVue.fol && memoireDePlanete.P.get(confortDeVue.fol.p),
      v = this.id !== null ? vlVia(this.id) : null;
    if (v && v.mo !== undefined && this.p) {
      this.he = filHeritier(v);
      this.id = null;
      this.at = 11;
      if (confortDeVue.fol) Regard.suivre(null);
      Regard.viser(this.p);
      confortDeVue.zd = 14;
      contemplation.idle = 3;
      lancerGerbe(0, this.p, ['#ffffff', '#fff6dc'], 9, 0.3, 0.8, 2.4, 0.016, -0.08);
      return;
    }
    if (!confortDeVue.fol) {
      this.id = null;
      return;
    }
    if (!e || !e.me || e.me.mo !== undefined) return;
    if (this.id !== e.me.id) {
      this.id = e.me.id;
      this.an = ecosysteme.year;
      store.set('czFil', this.id);
    }
    this.p = (this.p || new V3()).copy(e.p);
    if (ecosysteme.year > this.an + (ecosysteme.si === 0 && ecosysteme.f < 0.1 ? 0 : -1) && ecosysteme.year !== this.an) {
      this.an = ecosysteme.year;
      this.noter('filan', e.p);
    }
    if (this.cd <= 0) this.cd = this.soir(e) ? 38 : 5;
  }

  /* la visite d'après : on la retrouve là où elle est */
  dessiner(rdt) {
    if (this.re === null || !commence || chargement.on || !memoireDePlanete.on || !enContemplation() || relief.play) return;
    if (confortDeVue.fol || (contemplation.idle < 5 && this.lu > 2) || vieNocturne.on || plongee.on || sousLaTerre.on) {
      this.re = null;
      return;
    }
    if ((this.lu += rdt) < 12) return;
    const e = filEnt(this.re);
    this.re = null;
    if (e && positionDeVue.d > 13) {
      Regard.viser(e.p);
      confortDeVue.zd = 14.2;
      this.noter('filretour', e.p);
    }
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  /* le soir, les siens se rapprochent */
  soir(e) {
    const i = e.me,
      k = i.k,
      s = e.p.dot(directionDuSoleil);
    if (s < 0.03 || s > 0.42) return 0;
    let b = null,
      bs = 0;
    for (const x of memoireDePlanete.P.values()) {
      if (!x.me || x === e || Sphere.distance(x.p, e.p) > 0.2) continue;
      const q = filProche(i, x.me) || (x.me.k === k && x.me.mo === undefined ? 0.6 - Sphere.distance(x.p, e.p) : 0);
      if (q > bs) {
        bs = q;
        b = x;
      }
    }
    if (!b) return 0;
    const q = pick(['ami', 'blotti']);
    let c = null;
    if (MOUVEMENTS[k]) {
      if (!b.cra && !e.cra && caLibre(k, b) && caLibre(k, e)) c = caLance(k, b, q, { o: e });
    } else if (MOUVEMENTS_DE_TOUS[k]) {
      if (cxLib(k, b, 2) && cxLib(k, e, 2)) c = cxLance(k, b, q, { o: e });
    }
    if (c) {
      this.n++;
      this.noter('filsoir', e.p);
    }
    return c ? 1 : 0;
  }
}
const filDUneVie = new FilDUneVie();
const filEnt = id => {
  for (const e of memoireDePlanete.P.values()) if (e.me && e.me.id === id && isFinite(e.p.x)) return e;
  return null;
};
const filProche = (i, j) =>
  i !== j &&
  i.k === j.k &&
  j.mo === undefined &&
  (j.me === i.id || j.pa === i.id
    ? 4
    : i.me === j.id || i.pa === j.id
      ? 3
      : i.me !== undefined && i.me === j.me
        ? 2
        : i.am && i.am.includes(j.id)
          ? 1
          : 0);
function filHeritier(i) {
  let b = null,
    bs = 0;
  for (const e of memoireDePlanete.P.values()) {
    if (!e.me || !isFinite(e.p.x)) continue;
    const s = filProche(i, e.me) || (e.me.k === i.k && e.me.mo === undefined ? 0.5 : 0);
    if (s > bs) {
      bs = s;
      b = e;
    }
  }
  return b;
}
function filVa(e) {
  Regard.viser(e.p);
  const o = contemplation.lookAll().find(o => o.p === e.p) || { k: e.me.k, p: e.p, o: e, t: e.me.n };
  Regard.suivre(o);
}

setTimeout(
  () =>
    store.get('czFil').then(x => {
      if (typeof x === 'number') filDUneVie.re = x;
    }),
  0
);
filDUneVie.brancher();
