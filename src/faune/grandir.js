/* ================= v167 : grandir =================
   Les petits d'une même portée s'invitent, se poursuivent, se renversent ; on apprend à chasser en jouant. Puis un matin le jeune touche une dernière fois le museau de sa mère, s'en va, s'arrête, se retourne. Il part quand même. */
class Grandir extends Systeme {
  on = 1;
  cd = 6;
  st = {};

  constructor() {
    super('GRD');
  }

  recommencer() {
    this.st = {};
    this.cd = 6;
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    if ((this.cd -= dt) <= 0) this.cd = grCherche() ? 20 : 3;
    for (const M of [betes.foxes, betes.wolves, betes.bears])
      for (const e of M) if (e.rg && e.rg.rn && e.rg.rn.gr && !e.gr_l && !e.gr_g) grLache(e);
  }

  relire(L) {
    for (const o of L) {
      const e = o.o;
      if (!e) continue;
      if (e.gr_l)
        o.t =
          e.gr_l.ph === 'salut'
            ? 'Les coudes au sol, la queue en l’air : « on joue ? »'
            : e.gr_l.ph === 'corps'
              ? 'Deux petits se renversent pour rire'
              : 'Attrape-moi si tu peux';
      else if (e.gr_g)
        o.t =
          e.gr_g.ph === 'museau'
            ? 'Une dernière fois, nez contre nez'
            : e.gr_g.ph === 'regarde'
              ? 'Il se retourne, une fois'
              : 'Il est grand maintenant. Il s’en va';
    }
  }

  signaler(L) {
    for (const M of [betes.foxes, betes.bears, betes.wolves])
      for (const e of M) if (e.gr_g || (e.gr_l && e.gr_l.a === e)) L.push({ k: grEsp(e), p: e.p, d: 13, w: e.gr_g ? 30 : 16 });
  }

  compterVies(a) {
    for (const [k, M] of [
      ['fox', betes.foxes],
      ['bear', betes.bears],
      ['wolf', betes.wolves]
    ])
      for (const e of M) if (e.gr_g || e.gr_l) a(k, e.p, e.gr_g ? 14 : 9, e);
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  finirLutte(u) {
    for (const e of [u.a, u.b]) {
      e.gr_l = null;
      grLache(e);
      e.moving = 0;
      if (u.k === 'fox') {
        e.st = 'sit';
        e.t = rnd(2, 5);
      } else {
        e.pt = rnd(10, 20);
        e.pj = null;
      }
    }
    this.cd = rnd(14, 26);
  }

  /* rend vrai tant que le jeu tient la bête */
  lutte(e, dt) {
    const u = e.gr_l,
      a = u.a,
      b = u.b;
    if (
      !this.on ||
      grPart(a) ||
      grPart(b) ||
      (u.k === 'fox' && !(betes.foxes.includes(a) && betes.foxes.includes(b))) ||
      (u.k === 'wolf' && !(betes.pack && betes.pack.st === 'rest' && betes.wolves.includes(a) && betes.wolves.includes(b))) ||
      Planete.pleut(a.p) ||
      u.tot > 45
    ) {
      this.finirLutte(u);
      return false;
    }
    if (e !== a) return true;
    u.t += dt;
    u.tot = (u.tot || 0) + dt;
    a.moving = b.moving = 0;
    if (u.k === 'fox') {
      a.st = b.st = 'sit';
      a.t = b.t = 2;
    }
    const d = Sphere.distance(a.p, b.p),
      V = s => {
        u.ph = s;
        u.t = 0;
      },
      S = u.k === 'fox' ? 0.03 : 0.034;
    if (u.ph === 'va') {
      grPose(a, u.k, { h: 0.1, y: 0, tp: 0.4 });
      grPose(b, u.k, { h: -0.05, y: 0 });
      pfTour(b, a.p, dt, 3);
      if (d < S * 1.6 || u.t > 8) V('salut');
      else {
        if (u.k === 'fox') a.st = 'walk';
        Animal.marcherVers(a, b.p, 0.022, dt, grOk);
        if (a.done) {
          a.done = false;
          V('salut');
        }
      }
    }
    /* le salut : les coudes au sol, le derrière en l'air, la queue qui bat */
    else if (u.ph === 'salut') {
      pfTour(a, b.p, dt, 6);
      pfTour(b, a.p, dt, 6);
      const s = Math.min(1, u.t * 3);
      grPose(a, u.k, { h: 0.35 * s, y: 0.2 * Math.sin(u.t * 7), sal: s, tp: 0.7 });
      grPose(b, u.k, { h: -0.1, y: 0.5 * Math.sin(u.t * 2.4) });
      if (u.t > 1.5) {
        V('course');
        const q = Sphere.autourDe(b.p, 0.07, q => grOk(q) && Sphere.distance(q, a.p) > 0.05, 20);
        u.q = q;
        if (!q) V('corps');
      }
    } else if (u.ph === 'course') {
      if (u.k === 'fox') a.st = b.st = 'walk';
      if (Animal.marcherVers(b, u.q, 0.046, dt, grOk) || b.done) {
        b.done = false;
      }
      _gr1.copy(b.p).addScaledVector(b.head, -S).normalize();
      Animal.marcherVers(a, Sphere.distance(a.p, b.p) > S * 1.3 ? b.p : _gr1, 0.05, dt, grOk);
      a.done = false;
      a.moving = b.moving = 1;
      grPose(a, u.k, { g: 1, h: 0.1, y: 0, tp: 0.5 });
      grPose(b, u.k, { g: 1, h: -0.1, y: 0.3 * Math.sin(u.t * 6), tp: 0.5 });
      if (Sphere.distance(b.p, u.q) < 0.012 || u.t > 3) V('corps');
    }
    /* corps à corps : l'un debout, l'autre sur le dos, et l'on échange */
    else if (u.ph === 'corps') {
      if (d > S) Animal.marcherVers(a, b.p, 0.03, dt, grOk);
      a.done = false;
      pfTour(a, b.p, dt, 8);
      pfTour(b, a.p, dt, 8);
      const w = Math.sin(u.t * 8.5);
      grPose(a, u.k, { h: 0.35 + 0.3 * w, y: 0.7 * Math.sin(u.t * 5.1), sal: -0.7 * Math.max(0, w) });
      grPose(b, u.k, {
        h: -0.2 - 0.3 * w,
        y: -0.7 * Math.sin(u.t * 5.1 + 0.6),
        dos: Math.min(1, u.t * 1.6) * clamp((3.2 - u.t) * 2, 0, 1)
      });
      if (Math.random() < dt * 5) pfPoudre(b.p);
      if (!u.dit) {
        u.dit = 1;
        this.noter('luttejeu', a.p);
      }
      if (u.t > 3.3) {
        a.app = Math.min(1, (a.app || 0) + 0.06);
        b.app = Math.min(1, (b.app || 0) + 0.06);
        if (++u.n >= u.m) {
          this.finirLutte(u);
          return true;
        }
        u.a = b;
        u.b = a;
        V('salut');
      }
    }
    return true;
  }

  partir(e, m, k) {
    if (e.gr_g || !m || !this.on) return false;
    if (e.gr_l) this.finirLutte(e.gr_l);
    e.gr_g = { ph: 'museau', t: 0, m, k, tot: 0 };
    return true;
  }
}
const grandir = new Grandir();
const _gr1 = new V3(),
  _gr2 = new V3();

const grEsp = e => (betes.wolves.includes(e) ? 'wolf' : e.mere || betes.bears.includes(e) ? 'bear' : 'fox');
/* une pose qui passe par-dessus la vie ordinaire, avec le squelette des petits riens */
function grPose(e, b, q) {
  if (!e.rg) return;
  let G = e.rg.rn;
  if (!G || !G.gr) {
    if (G) return;
    G = e.rg.rn = {
      k: 'jeu',
      gr: 1,
      b,
      e,
      t: 0,
      d: 99,
      q: {},
      tete: 0,
      s: 1,
      fr: -9,
      nz: new V3(),
      M: new THREE.Matrix4(),
      gen: 0,
      g: 'lutte'
    };
  }
  G.q = q;
  return G;
}
function grLache(e) {
  if (e.rg && e.rg.rn && e.rg.rn.gr) e.rg.rn = null;
}
const grOk = Planete.convientAuxCerfs,
  grPart = e => e.adieu > 0 || e.dead || e.al > 0 || e.run > 0;
/* ----- la lutte pour rire ----- */
function grCherche() {
  const P = [
    betes.foxes.filter(f => f.mom && ['sit', 'walk'].includes(f.st)),
    betes.pack && betes.pack.st === 'rest' ? betes.wolves.filter(w => w.pup && w.pj !== 'saut') : []
  ];
  for (const L of P)
    for (const a of L)
      for (const b of L)
        if (
          a !== b &&
          !a.gr_l &&
          !b.gr_l &&
          !a.gr_g &&
          !b.gr_g &&
          a.rg &&
          b.rg &&
          !a.rg.rn &&
          !b.rg.rn &&
          !grPart(a) &&
          !grPart(b) &&
          a.p.dot(contemplation.vc) > 0.8 &&
          Sphere.distance(a.p, b.p) < 0.14
        ) {
          const u = { a, b, k: grEsp(a), ph: 'va', t: 0, n: 0, m: 2 + Math.floor(Math.random() * 2) };
          a.gr_l = b.gr_l = u;
          a.pj = b.pj = null;
          return 1;
        }
  return 0;
}

/* ----- le départ ----- */

function grFinDepart(e) {
  const g = e.gr_g;
  e.gr_g = null;
  grLache(e);
  if (!g) return;
  const n = e.me ? e.me.n : null;
  memoireDePlanete.noter(
    MEI[g.k].e,
    n
      ? `${n} est parti${meE(e.me)} vivre sa vie.`
      : `Un jeune ${g.k === 'fox' ? 'renard' : g.k === 'bear' ? 'ours' : 'loup'} est parti vivre sa vie. Il s’est retourné une fois.`,
    e.me
  );
  if (g.k === 'fox') {
    e.mom = null;
    e.hc = e.p.clone();
    e.st = 'sit';
    e.t = 3;
    e.tg = null;
  } else if (g.k === 'bear') e.fini = 1;
  else {
    const W = betes.wolves,
      i = W.indexOf(e);
    if (i > 0 && W.length > 2) {
      W.splice(i, 1);
      W.forEach((x, j) => {
        x.id = j;
        x.rs = null;
      });
      if (e.me) {
        e.me.mo = undefined;
      }
    }
  }
}

/* au crochet des trois boucles */
function grTient(e, dt) {
  if (e.gr_g) return e.quitterSaMere(dt);
  if (e.gr_l) return grandir.lutte(e, dt);
  return false;
}
/* le salut et le dos se lisent dans l'assiette du corps */
function grVif(G, r, rdt) {
  const q = G.q;
  if (q.sal) {
    r.gr_s = (r.gr_s || 0) + (q.sal - (r.gr_s || 0)) * Math.min(1, rdt * 9);
  } else r.gr_s = (r.gr_s || 0) * Math.max(0, 1 - rdt * 7);
  if (Math.abs(r.gr_s) > 0.01) _tilt += 0.5 * r.gr_s;
  r.gr_d = (r.gr_d || 0) + ((q.dos || 0) - (r.gr_d || 0)) * Math.min(1, rdt * 7);
  if (r.gr_d > 0.01) _roul += 1.9 * r.gr_d + 0.15 * r.gr_d * Math.sin(souffleVivant.value * 9);
}
grandir.brancher();
