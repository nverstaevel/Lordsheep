/* ================= v168 : les liens =================
   Certains vivent à deux, et se retrouvent d'une année à l'autre : renards, loups, loups blancs. D'autres ont un rival, toujours le même : on se regarde, on marche côte à côte, et l'un des deux finit par baisser la tête. Personne ne se blesse. */
class Rencontres extends Systeme {
  on = 1;
  t = 0;
  cd = 14;
  st = {};
  C = ['fox', 'wolf', 'loupblanc'];
  R = ['sheep', 'deer', 'eleph', 'girafe', 'kangourou', 'boeufmusque', 'wolf', 'fox', 'capybara', 'loupblanc'];

  constructor() {
    super('LZN');
  }

  recommencer() {
    this.st = {};
    this.cd = 14;
    this.t = 0;
  }

  vivre(dt) {
    if (!this.on || !memoireDePlanete.on || relief.play) return;
    if ((this.t -= dt) <= 0) {
      this.t = 2;
      this.couples();
      this.retrouver(2);
    }
    if ((this.cd -= dt) <= 0) this.cd = this.defier() ? rnd(35, 60) : 5;
  }

  relire(L) {
    for (const o of L) {
      const e = o.o,
        u = e && (e.cra || e.cax || {}).u;
      if (u)
        o.t =
          u.ph === 'va'
            ? 'Va trouver son rival'
            : u.ph === 'face'
              ? 'Deux rivaux se regardent. Le premier qui bouge…'
              : u.ph === 'flanc'
                ? 'Côte à côte, chacun montre sa taille'
                : u.p === e
                  ? 'A baissé la tête. Il s’en va, sans une égratignure'
                  : 'A gagné, sans se battre';
      else if (e && e.st === 'sleep' && e.me && o.k === 'fox') {
        const m = this.moitie('fox', e);
        if (m && m.st === 'sleep' && Sphere.distance(m.p, e.p) < 0.06) o.t = 'Deux renards dorment l’un contre l’autre';
      }
    }
  }

  noterVu(s, e) {
    this.st[s] = (this.st[s] || 0) + 1;
    noterMouvementVu(s, e);
  }

  /* sa moitié, si elle est de ce monde */
  moitie(k, e) {
    if (!this.on || !e.me || e.me.co === undefined) return null;
    for (const o of memoireDePlanete.P.values()) if (o !== e && o.me && o.me.id === e.me.co) return o;
    return null;
  }

  couples() {
    for (const k of this.C) {
      const L = lzTous(k).filter(e => !e.mom);
      for (const e of L) {
        const i = e.me;
        if (i.co !== undefined && !lzQui(i.co)) {
          const a = memoireDePlanete.m.A.find(x => x.id === i.co);
          delete i.co;
          i.vf = memoireDePlanete.m.an;
          memoireDePlanete.noter('🌙', `${i.n} vit seul${meE(i)} maintenant.${a ? ` ${a.n} n’est plus là.` : ''}`, i);
        }
        if (i.co !== undefined || memoireDePlanete.m.an - (i.vf ?? -9) < 1) continue;
        const o = Sphere.plusProche(
          L.filter(
            x =>
              x !== e &&
              x.me.co === undefined &&
              x.me.s !== i.s &&
              memoireDePlanete.m.an - (x.me.vf ?? -9) >= 1 &&
              x.me.me !== i.id &&
              i.me !== x.me.id &&
              !(i.me !== undefined && i.me === x.me.me)
          ),
          e.p,
          3,
          () => true
        );
        if (!o || (k === 'wolf' && L.some(x => x.me.co !== undefined))) continue;
        i.co = o.me.id;
        o.me.co = i.id;
        memoireDePlanete.sale = 1;
        memoireDePlanete.noter('💞', `${i.n} et ${o.me.n} ne se quittent plus.`, i);
      }
    }
  }

  /* loin l'un de l'autre, le temps compte ; quand ils se retrouvent, ils se le disent */
  retrouver(dt) {
    for (const k of this.C)
      for (const e of lzTous(k)) {
        if (e.me.co === undefined || e.me.co < e.me.id) continue;
        const o = this.moitie(k, e);
        if (!o) continue;
        const d = Sphere.distance(e.p, o.p);
        if (d > 0.13) e.lz_s = (e.lz_s || 0) + dt;
        else if (d < 0.1 && e.lz_s > 14 && e.p.dot(contemplation.vc) > 0.85) {
          let c = null;
          if (MOUVEMENTS[k]) {
            if (estLibrePourUneEnvie(k, e) && estLibrePourUneEnvie(k, o) && !e.cra && !o.cra && !o.mom)
              c = lancerEnvie(k, e, 'ami', { o, d: 13 });
          } else if (estLibrePourUnMouvement(k, e, 3) && estLibrePourUnMouvement(k, o, 3)) c = lancerMouvement(k, e, 'ami', { o, d: 13 });
          if (c) {
            c.v = 'museau';
            e.lz_s = 0;
            this.noterVu('lzretrouve', e);
          }
        }
      }
  }

  defier() {
    const V = this.R.slice().sort(() => Math.random() - 0.5);
    for (const k of V) {
      for (const e of lzTous(k)) {
        if (e.p.dot(contemplation.vc) < 0.85 || e.vag > 0.5 || Blessures.mal(e) > 0.2) continue;
        const lib = x => (MOUVEMENTS[k] ? !x.cra && estLibrePourUneEnvie(k, x) && !x.mom : estLibrePourUnMouvement(k, x, 2));
        if (!lib(e)) continue;
        const o = lzRival(k, e);
        if (!o || !lib(o) || Sphere.distance(e.p, o.p) > 0.24) continue;
        if (lzLance(k, e, o)) return 1;
      }
    }
    return 0;
  }
}
const rencontres = new Rencontres();

const lzQui = id => (id === undefined ? null : memoireDePlanete.m.A.find(i => i.id === id && i.mo === undefined) || null);
const lzL = k => (MOUVEMENTS[k] ? caGroupe(k, { hd: 0 }) : MOUVEMENTS_DE_TOUS[k].L()).filter(e => e && e.me && !e.petit);
const lzTous = k =>
  k === 'sheep'
    ? betes.flock.filter(e => e.me && !e.lamb)
    : k === 'deer'
      ? contemplation.walkers.filter(e => e.kind === 'deer' && e.me && !e.fa)
      : lzL(k);

/* ----- le rival ----- */
function lzRival(k, e) {
  const i = e.me,
    G = lzTous(k).filter(x => x !== e && (k !== 'sheep' || x.hd === e.hd) && (k !== 'deer' || x.hc === e.hc));
  let o = i.ri !== undefined && G.find(x => x.me.id === i.ri);
  if (o) return o;
  if (i.ri !== undefined && lzQui(i.ri)) return null;
  const am = i.am || [];
  o = Sphere.plusProche(
    G.filter(
      x => (x.me.ri === undefined || !lzQui(x.me.ri)) && !am.includes(x.me.id) && x.me.id !== i.co && x.me.me !== i.id && i.me !== x.me.id
    ),
    e.p,
    1,
    () => true
  );
  if (!o) return null;
  i.ri = o.me.id;
  o.me.ri = i.id;
  memoireDePlanete.sale = 1;
  return o;
}

function lzLance(k, e, o) {
  const f = x => (x.sc || 1) * (1 + 0.02 * Math.min(9, memoireDePlanete.vieillir(x.me))) + (x.me.gg || 0) * 0.02 + Math.random() * 0.12,
    u = { a: e, b: o, k, t: 0, ph: 'va', p: f(e) < f(o) ? e : o, s: Math.random() < 0.5 ? -1 : 1 },
    F = MOUVEMENTS[k] ? lancerEnvie : lancerMouvement;
  if (!F(k, e, 'defi', { o, u })) return 0;
  if (!F(k, o, 'defi', { o: e, u, sec: 1 })) {
    MOUVEMENTS[k] ? finirEnvie(e) : finirMouvement(e);
    return 0;
  }
  for (const x of [e, o]) {
    const c = x.cra || x.cax;
    c.ph = 1;
    c.d = 40;
  }
  return 1;
}
/* pas(but, vitesse) et face(point) viennent du système de chacun ; rend vrai quand c'est fini */
function lzDefi(k, e, c, dt, pas, face) {
  const u = c.u,
    o = c.o,
    q = c.q;
  if (!u || o.dead || o.adieu || (o.cra || o.cax || {}).u !== u) return true;
  if (!c.sec) u.t += dt;
  const d = Sphere.distance(e.p, o.p),
    L = MOUVEMENTS[k] ? MOUVEMENTS[k].d * 1.5 : Math.max((cxW(k, e, 1) + cxW(k, o, 1)) * 1.18, (cxW(k, e, 0) + cxW(k, o, 0)) * 2.1),
    l = MOUVEMENTS[k] ? MOUVEMENTS[k].d * 1.15 : (cxW(k, e, 0) + cxW(k, o, 0)) * 2.1,
    V = MOUVEMENTS[k] ? MOUVEMENTS[k].v : MOUVEMENTS_DE_TOUS[k].v,
    W = s => {
      u.ph = s;
      u.t = 0;
    },
    pose = (h, y) => {
      q.h = q.hd = h;
      q.y = q.ny = y;
    };
  if (u.ph === 'va') {
    pose(-0.15, 0);
    if (d > L) pas(o.p, V * (d > L * 1.6 ? 1.25 : 0.7));
    else face(o.p);
    if (!c.sec && (d <= L * 1.08 || u.t > 18)) {
      if (d > L * 1.5) return true;
      W('face');
    }
  }
  /* ne pas bouger, voilà toute la question */
  else if (u.ph === 'face') {
    face(o.p);
    pose(-0.38 + 0.03 * Math.sin(u.t * 2 + (c.sec ? 1 : 0)), 0.04 * Math.sin(u.t * 1.3));
    if (!c.sec && u.t > 3) {
      W('flanc');
      rencontres.noterVu('lzdefi', e);
      const n = new V3().crossVectors(e.p, _cxB.copy(o.p).sub(e.p)).normalize().multiplyScalar(u.s);
      u.n = n;
    }
  } else if (u.ph === 'flanc') {
    const G = new V3().copy(e.p).addScaledVector(u.n, 0.09);
    if (d < l) G.addScaledVector(_cxB.copy(e.p).sub(o.p), 0.5);
    else if (d > l * 1.4) G.addScaledVector(_cxB.copy(o.p).sub(e.p), 0.25);
    G.normalize();
    pas(G, V * 0.45);
    pose(-0.3, e.regarderVers(o) * 0.75);
    if (!c.sec && u.t > 5) {
      W('cede');
      u.p.lz_f = null;
      {
        const g = u.p === u.a ? u.b : u.a;
        if (u.p.me && g.me) {
          u.p.me.per = g.me.id;
          delete g.me.per;
          memoireDePlanete.sale = 1;
        }
      }
    }
  } else if (e === u.p) {
    if (u.t < 1.3) {
      pose(0.35 * Math.min(1, u.t * 2), 0);
    } else {
      pose(0.3, 0);
      if (!e.lz_f) {
        const K = MOUVEMENTS[k] ? MOUVEMENTS[k].ok(e) : MOUVEMENTS_DE_TOUS[k].ok;
        e.lz_f = betes.fuirLoinDe(e, o, 0.06);
        if (!K(e.lz_f)) e.lz_f = Sphere.autourDe(e.p, 0.07, q => K(q) && Sphere.distance(q, o.p) > d, 20) || e.p.clone();
      }
      pas(e.lz_f, V);
    }
  } else {
    face(o.p);
    pose(-0.34 + 0.02 * Math.sin(u.t * 2), 0);
    if (u.t > 5.4) {
      o.lz_f = null;
      e.me && (e.me.gg = (e.me.gg || 0) + 1);
      return true;
    }
  }
  return false;
}
/* dans la fiche */
function lzFiche(i) {
  const c = lzQui(i.co),
    r = lzQui(i.ri);
  return (
    (c ? ` Partage la vie ${avecDe(c.n)}.` : '') +
    (r ? ` Son rival de toujours : ${r.n}${(i.gg || 0) > (r.gg || 0) ? `, qui baisse souvent la tête` : ''}.` : '')
  );
}
Object.assign(CAD_, { defi: 40 });
Object.assign(CXD, { defi: 40 });
Object.assign(CADIT, { defi: 'se mesure du regard à son rival' });
rencontres.brancher();
