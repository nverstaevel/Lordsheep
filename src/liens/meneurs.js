/* ================= v169 : les meneurs =================
   Qui marche devant ? Dans chaque troupeau, quelqu'un choisit le chemin, à sa manière : loin, tout près, ou vers la meilleure herbe. Avant de partir, les éléphants donnent leur avis ; en route, la première se retourne et compte.
   Et la place se transmet : nez contre nez quand l'âge vient, ou d'un long regard quand deux y prétendent. */
class Meneurs extends Systeme {
  on = 1;
  t = 0;
  st = {};
  K = ['eleph', 'girafe', 'capybara', 'boeufmusque', 'loupblanc'];
  an = {};

  constructor() {
    super('MNR');
  }

  recommencer() {
    this.st = {};
    this.t = 8;
    this.lu = 0;
  }

  vivre(dt) {
    if (!this.on || !memoireDePlanete.on || relief.play || (this.t -= dt) > 0) return;
    this.t = 5;
    this.souvenir();
    if (this.releves()) this.t = 40;
  }

  relire(L) {
    const G = savaneEtLagune.G;
    if (G)
      for (const o of L)
        if (G.M.includes(o.o)) {
          if (G.mnV) o.t = o.o === G.M[0] ? 'Elle propose un chemin' : 'Chacun donne son avis avant de partir';
          else if (G.mnA > 0 && o.o === G.M[0]) o.t = 'Elle s’est retournée. Elle les compte';
        }
  }

  noterVu(s, e) {
    this.st[s] = (this.st[s] || 0) + 1;
    noterMouvementVu(s, e);
  }

  chef(e, G) {
    return e.hd ? e.hd.lead === e : e.kind === 'deer' && this.on ? mnBiche(G) === e : false;
  }

  elan(e, G) {
    return !this.on ? 1 : this.chef(e, G) ? 2.2 : 0.75;
  }

  but(e, G, f0) {
    const f = () => lmBut(f0),
      a = f();
    if (!this.on || !a || !this.chef(e, G)) return a;
    const s = mnStyle(e),
      b = s && s !== 'droit' ? f() : null;
    if (!b) return a;
    const n = s === 'herbe' ? mnVert(a) - mnVert(b) : (Sphere.distance(a, e.p) - Sphere.distance(b, e.p)) * (s === 'loin' ? 1 : -1);
    return n >= 0 ? a : b;
  }

  voter(G, dt) {
    const v = G.mnV;
    if (!v) return false;
    if (!this.on || G.R || G.al > 0) {
      G.mnV = null;
      return false;
    }
    const M = G.M.filter(e => !e.petit),
      M0 = G.M[0];
    v.t += dt;
    G.t += dt;
    M.forEach((e, i) => {
      e.moving = 0;
      const t0 = 0.6 + i * 1.1,
        q = i && v.t < t0 + 1.6 && i % 2 ? v.a : G.tg;
      if (v.t > t0 * 0.5) Animal.orienter(e, q, Math.min(1, dt * 1.6));
      if (v.t > t0 && !(v.n > i)) {
        v.n = i + 1;
        e.bar = 1.5;
        if (!i || i === M.length - 1) Sons.bruit('grunt', e.p);
      }
    });
    if (!v.dit && v.t > 1.5) {
      v.dit = 1;
      this.noterVu('mnvote', M0);
    }
    if (v.t > M.length * 1.1 + 2.2) {
      G.mnV = null;
      M0.bar = 1.6;
      return false;
    }
    return true;
  }

  /* en route, elle se retourne et les compte */
  compter(G, dt) {
    const M0 = G.M[0];
    if (!this.on || G.R) return false;
    G.mnC = (G.mnC || 0) - dt;
    if (G.mnA > 0) {
      G.mnA -= dt;
      G.t += dt;
      M0.moving = 0;
      let l = null,
        d = 0;
      for (const e of G.M) {
        const a = Sphere.distance(e.p, M0.p);
        if (a > d) {
          d = a;
          l = e;
        }
      }
      if (l) Animal.orienter(M0, l.p, Math.min(1, dt * 1.5));
      if (d < 0.2) G.mnA = Math.min(G.mnA, 0.6);
      return true;
    }
    if (G.mnC <= 0) {
      G.mnC = 3;
      const d = Math.max(...G.M.map(e => Sphere.distance(e.p, M0.p)));
      if (d > 0.3 && d < 0.9) {
        G.mnA = 6;
        G.mnC = 24;
        this.noterVu('mncompte', M0);
      }
    }
    return false;
  }

  releves() {
    for (const k of this.K) {
      const M = mnM(k),
        a = M && M[0];
      if (!a || !a.me || !(a.vag > 0.5) || a.p.dot(contemplation.vc) < 0.3 || a.cax) continue;
      const G = mnG(k);
      if (k === 'eleph' && (!['broute', 'poudre'].includes(G.st) || G.nais || G.fin > 0 || G.R)) continue;
      const b = M.filter(e => e !== a && !e.petit && e.me && !(e.vag > 0.3) && Sphere.distance(e.p, a.p) < 0.22).sort(
        (x, y) => memoireDePlanete.vieillir(y.me) - memoireDePlanete.vieillir(x.me)
      )[0];
      if (!b || !estLibrePourUnMouvement(k, a, 3) || !estLibrePourUnMouvement(k, b, 3)) continue;
      const c = lancerMouvement(k, a, 'ami', { o: b, d: 14 });
      if (!c) continue;
      c.v = (MOUVEMENTS_DE_TOUS[k].non || []).includes('museau') ? 'cote' : 'museau';
      c.passe = () => mnEchange(k, a, b);
      return 1;
    }
    for (const G of new Set(contemplation.walkers.filter(e => e.kind === 'deer' && e.hc.G).map(e => e.hc.G))) {
      if (!G.M || G.M.length < 3) continue;
      const a = mnBiche(G);
      if (!a || !(a.vag > 0.55) || a.p.dot(contemplation.vc) < 0.3) continue;
      const b = G.M.filter(e => e !== a && !e.stag && !e.fa && !e.adieu && !(e.vag > 0.3)).sort((x, y) => y.ag - x.ag)[0];
      if (
        b &&
        vgPasse('deer', a, b, () => {
          G.mn = b;
          a.sage = 1;
          mnDire('deer', a, b);
        })
      )
        return 1;
    }
    return 0;
  }

  /* la planète se souvient de qui menait */
  souvenir() {
    const C = memoireDePlanete.m && memoireDePlanete.m.CH;
    if (!C) return;
    for (const k of this.K) {
      const M = mnM(k);
      if (C[k] === undefined || !M || !M[0]) continue;
      const j = M.findIndex(e => e.me && e.me.id === C[k] && !e.petit);
      if (j > 0 && !M[0].cax && !M[j].cax && !M.some(e => e.p.dot(contemplation.vc) > 0.8)) {
        const a = M[0],
          b = M[j],
          x = a.i;
        M[0] = b;
        M[j] = a;
        a.i = b.i;
        b.i = x;
      }
      if (j < 0) delete C[k];
    }
  }

  mener(e) {
    if (!e || !e.me) return false;
    for (const k of this.K) {
      const M = mnM(k);
      if (M && M[0] === e) return true;
    }
    if (e.hd && e.hd.lead === e) return true;
    if (betes.wolves[0] === e) return true;
    return !!(e.kind === 'deer' && e.hc.G && e.hc.G.mn === e);
  }
}
const meneurs = new Meneurs();

/* la manière : elle vient du caractère */
const mnStyle = e => {
  const n = motDeCaractere(e);
  return ['curieux', 'joueur', 'distrait', 'matinal'].includes(n)
    ? 'loin'
    : ['gourmand', 'patient', 'tendre'].includes(n)
      ? 'herbe'
      : ['prudent', 'calme', 'frileux', 'reveur'].includes(n)
        ? 'pres'
        : n
          ? 'droit'
          : '';
};
const MNT = {
  loin: 'aime les longs chemins',
  herbe: 'connaît les bonnes herbes',
  pres: 'ne va jamais bien loin',
  droit: 'ne change jamais d’avis'
};
const mnG = k =>
    k === 'eleph'
      ? savaneEtLagune.G
      : k === 'girafe'
        ? savane.G
        : k === 'capybara'
          ? jungle.C
          : k === 'boeufmusque'
            ? toundra.M
            : toundra.W,
  mnM = k => {
    const G = mnG(k);
    return G ? (k === 'boeufmusque' || k === 'loupblanc' ? G.L : G.M) : null;
  };
/* la biche la plus sage mène la harde ; elle le reste jusqu'à ce qu'elle passe sa place */
function mnBiche(G) {
  if (G.mn && G.M.includes(G.mn) && !G.mn.adieu && !G.mn.stag) return G.mn;
  const L = G.M.filter(e => !e.stag && !e.fa && !e.adieu).sort((a, b) => (b.me ? 1 : 0) - (a.me ? 1 : 0) || b.ag - a.ag);
  return (G.mn = L[0] || null);
}

/* elle donne le départ plus souvent que les autres */

const mnVert = q => {
  let s = 0;
  for (const g of herbes) if (g.p.dot(q) > 0.997) s += g.amount;
  return s;
};

/* pour les éléphants : la distance des promenades */

/* ----- le vote : chacun se tourne vers le chemin qu'il propose, puis tous vers le même ----- */

/* ----- la relève ----- */
function mnDire(k, a, b, dur) {
  const s = mnStyle(b);
  meneurs.noterVu('mnreleve', b);
  if (b.me) {
    memoireDePlanete.m.CH = memoireDePlanete.m.CH || {};
    memoireDePlanete.m.CH[k] = b.me.id;
    memoireDePlanete.sale = 1;
    memoireDePlanete.noter('👣', `${b.me.n} mène maintenant.${s ? ` ${b.me.s === 'f' ? 'Elle' : 'Il'} ${MNT[s]}.` : ''}`, b.me);
  }
  lancerGerbe(0, b.p, ['#ffe9a0', '#fff6dc'], 9, 0.4, 1, 1.4, 0.02, -0.1);
}
function mnEchange(k, a, b) {
  const M = mnM(k),
    i = M.indexOf(a),
    j = M.indexOf(b);
  if (i !== 0 || j < 1) return;
  M[0] = b;
  M[j] = a;
  const x = a.i;
  a.i = b.i;
  b.i = x;
  a.but = k === 'eleph' ? null : a.but;
  b.but = k === 'eleph' ? null : b.but;
  a.sage = 1;
  a.vrg = undefined;
  mnDire(k, a, b);
}

/* un long regard quand la place est vide : le premier qui baisse la tête suivra */
function mnVacant(k, L) {
  if (L.length < 2) return 0;
  const [a, b] = L;
  return lzLance(k, a, b);
}

function mnFiche(i) {
  let e = null;
  for (const o of memoireDePlanete.P.values()) if (o.me === i) e = o;
  if (!meneurs.mener(e)) return '';
  const s = mnStyle(e);
  return ` Mène les siens${s ? ` et ${MNT[s]}` : ''}.`;
}
meneurs.brancher();
