/* ================= v147 : les vieux =================
   L'âge se voit : le pas raccourcit, la tête descend, on met plus longtemps à se lever. Le troupeau le sait : quand un vieux traîne, quelqu'un s'arrête et l'attend.
   Et un jour calme, celui qui menait va trouver le suivant, nez contre nez. Après, il marche au milieu. */
class AncienDuGroupe extends Systeme {
  t = 0;
  st = {};
  on = 1;
  cd = 20;
  ca = 15;

  constructor() {
    super('VAG');
  }

  recommencer() {
    this.st = {};
    this.cd = 20;
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    this.cd -= dt;
    this.ca -= dt;
    if ((this.t -= dt) > 0) return;
    this.t = 2;
    for (const e of [...betes.flock, ...contemplation.walkers, ...betes.wolves, ...betes.foxes])
      e.vag = e.lamb || e.fa || e.pup || e.kind === 'peng' ? 0 : Math.max(vgAgeDe(e), 0.52 * Blessures.mal(e));
    for (const k in MOUVEMENTS_DE_TOUS)
      if (!MOUVEMENTS_DE_TOUS[k].j)
        for (const e of MOUVEMENTS_DE_TOUS[k].L()) {
          e.vag = e.petit ? 0 : Math.max(vgAgeDe(e), 0.52 * Blessures.mal(e));
          if (vgAgeDe(e) > 0.5 && Math.abs(e.p.dot(contemplation.vc)) > 0.95) noterMouvementVu('vgvieux', e);
        }
    if (this.cd <= 0) this.cd = vgChefs() ? 40 : 6;
    if (this.ca <= 0) this.ca = vgAttendre() ? 25 : 4;
  }

  noterVu(s, e) {
    this.st[s] = (this.st[s] || 0) + 1;
    noterMouvementVu(s, e);
  }
}
const ancienDuGroupe = new AncienDuGroupe();
/* 0 dans la force de l'âge, 1 très vieux */
const vgAgeDe = e =>
  e.life > 0 && e.ag !== undefined ? clamp((e.ag / e.life - 0.74) / 0.2, 0, 1) : e.me && !e.petit && meVieux(e.me) ? 0.85 : 0;

/* passer sa place : un vrai rendez-vous, puis le troupeau suit l'autre */
function vgPasse(k, a, b, fini) {
  if (
    a.sEndormir() ||
    b.sEndormir() ||
    a.cra ||
    b.cra ||
    !estLibrePourUneEnvie(k, a) ||
    !estLibrePourUneEnvie(k, b) ||
    Sphere.distance(a.p, b.p) > 0.3
  )
    return 0;
  const c = lancerEnvie(k, a, 'ami', { o: b, d: 15 });
  if (!c) return 0;
  c.v = 'museau';
  c.passe = fini;
  return 1;
}
function vgChefs() {
  for (const hd of new Set(betes.flock.map(s => s.hd))) {
    const a = hd && hd.lead;
    if (!a || a.lamb || !(a.vag > 0.55) || a.p.dot(contemplation.vc) < 0.3) continue;
    const L = betes.flock.filter(s => s.hd === hd && !s.lamb && s !== a && !(s.vag > 0.15)).sort((x, y) => y.ag - x.ag),
      b = L[0];
    if (
      b &&
      vgPasse('sheep', a, b, () => {
        hd.lead = b;
        hd.l0 = b;
        b.th3 = a.th3;
        a.sage = 1;
        a.direSonAge(b);
      })
    )
      return 1;
  }
  const W = betes.wolves,
    a = W[0];
  if (a && !a.pup && a.vag > 0.55 && betes.pack && betes.pack.st === 'rest') {
    const b = W.filter(w => !w.pup && w !== a && !(w.vag > 0.15)).sort((x, y) => y.ag - x.ag)[0];
    if (
      b &&
      vgPasse('wolf', a, b, () => {
        const i = W.indexOf(b);
        if (i < 1 || W[0] !== a) return;
        W.splice(i, 1);
        W.splice(0, 1);
        W.unshift(b);
        W.push(a);
        W.forEach((w, j) => {
          w.id = j;
          w.rs = null;
        });
        b.sc = 1.08;
        a.sage = 1;
        a.direSonAge(b);
      })
    )
      return 1;
  }
  return 0;
}

/* attendre celui qui traîne */
function vgAttend(k, e, o, c, q, dt) {
  if (!o || o.dead || o.adieu || Sphere.distance(o.p, e.p) < 0.062 || c.t > 13) {
    if (c.t > 2.5 && o && Sphere.distance(o.p, e.p) < 0.08) ancienDuGroupe.noterVu('vgattend', e);
    return true;
  }
  q.ny = q.y = e.regarderVers(o) * 0.95;
  q.hd = q.h = -0.15 + 0.05 * Math.sin(c.t * 1.6);
  return false;
}
function vgAttendre() {
  for (const [k, M, sys] of [
    ['sheep', betes.flock, 0],
    ['deer', contemplation.walkers.filter(e => e.kind === 'deer'), 0],
    ...Object.keys(MOUVEMENTS_DE_TOUS)
      .filter(k => !MOUVEMENTS_DE_TOUS[k].j && k !== 'bear')
      .map(k => [k, MOUVEMENTS_DE_TOUS[k].L(), 1])
  ])
    for (const o of M) {
      if (!(o.vag > 0.2) || o.lamb || o.fa || o.p.dot(contemplation.vc) < 0.8 || o.sEndormir()) continue;
      const G = M.filter(x => x !== o && x.hd === o.hd && x.hc === o.hc && !x.lamb && !x.fa && !x.petit);
      if (G.length < 2) continue;
      const n = Sphere.plusProche(G, o.p, 0.3, () => true);
      if (!n || Sphere.distance(n.p, o.p) < 0.085) continue;
      if (sys) {
        if (estLibrePourUnMouvement(k, n, 3)) {
          const c = lancerMouvement(k, n, 'attend', { o2: null });
          if (c) {
            c.vx = o;
            return 1;
          }
        }
      } else if (!n.cra && estLibrePourUneEnvie(k, n)) {
        const c = lancerEnvie(k, n, 'attend', {});
        if (c) {
          c.vx = o;
          return 1;
        }
      }
    }
  return 0;
}
Object.assign(CAD_, { attend: 14 });
Object.assign(CXD, { attend: 14 });
Object.assign(CADIT, { attend: 'attend celui qui traîne' });
ancienDuGroupe.brancher();
