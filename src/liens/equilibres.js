/* ================= v181 : les équilibres =================
   L'herbe nourrit les lapins, les lapins nourrissent les renards. Beaucoup de lapins une année, davantage de renards la suivante ; trop de renards, et les lapins se font rares.
   Alors les fleurs reviennent, parce que plus personne ne les croque. Personne ne commande, et ça tourne. */
class Equilibres extends Systeme {
  on = 1;
  st = {};
  t = 0;
  an = null;
  L = [];

  constructor() { super('EQL'); }

  recommencer() { this.st = {}; this.an = null; this.n = null; this.b = 0; }

  /* une fois l'an, à l'automne : les renards comptent ce qu'il y a à manger */
  vivre(dt) { if (!this.on || !isCozy() || !ME.on || !ME.m) return; if ((this.t -= dt) > 0) return; this.t = 4; const E = lkE(); if (!E) return; const n = eqN(); if (ECO.si === 2 && ECO.f > .3 && this.an !== ME.m.an) { this.an = ME.m.an; const F = Z2.foxes.filter(f => !f.mom && !f.fa), b = eqBut(n); E.F = F.length;
    if (F.length < b && Z2.foxes.length < 6) { const c = Sphere.chercherLieu(q => Planete.convientAuxCerfs(q) && q.dot(CZ.vc) < .6 && Z2.foxes.every(f => Sphere.distance(f.p, q) > .3) && CLX.aleatoire(q) < .3, 500); if (c) { Z2.foxes.push(new Renard({ p: c, head: Sphere.capAuHasard(c), hc: c.clone(), st: 'walk', t: 0, sc: TAILLE.fox, ph: rnd(0, 9), jump: 0, eq_n: 1 })); if (MEI.fox) MEI.fox.cap = Math.max(MEI.fox.cap || 0, Z2.foxes.length); ME.relier(); const f = Z2.foxes[Z2.foxes.length - 1]; ME.noter('🦊', `${f.me ? f.me.n : 'Un renard'} s’est installé${f.me ? meE(f.me) : ''} ici. Il y avait des lapins partout.`, f.me); this.n = f; } }
    else if (F.length > b && F.length > 1) { const f = F.find(f => f.eq_n && !f.moving && f.p.dot(CZ.vc) < .5 && !(f.me && (f.me.fav || f.me.co !== undefined))); if (f) { Z2.foxes.splice(Z2.foxes.indexOf(f), 1); if (f.me) { f.me.mo = ME.m.an; ME.noter('🦊', `${f.me.n} est parti${meE(f.me)}. Plus assez de lapins pour tout le monde.`, f.me); } if (MEI.fox) MEI.fox.cap = Z2.foxes.length; } } }
  const f = this.n; if (f && f.p.dot(CZ.vc) > .95) { this.n = null; this.noterVu('eqrenard', f.p); }
  /* l'herbe garde la trace : rase là où ils sont nombreux, en fleurs là où ils manquent */
  if (ECO.si < 2) { const k = n / 24; for (const g of grass) { if (Planete.estDesert(g.p)) continue; const r = Sphere.plusProcheParmi(rabbits, g.p, .05); if (r && k > 1.1 && g.amount > .45) g.amount -= .02 * k; else if (!r && k < .55 && !(g.bloom > 0) && g.amount > .5 && Math.random() < .035) { g.bloom = 60; if (g.p.dot(CZ.vc) > .96) this.noterVu('eqfleurs', g.p); } } }
  if (n > 28 && !this.b && ECO.si === 1) { const r = rabbits.find(r => r.alive && r.p.dot(CZ.vc) > .96); if (r) { this.b = 1; this.noterVu('eqlapins', r.p); } } else if (n < 18) this.b = 0; }

  noterVu(k, p) { this.st[k] = (this.st[k] || 0) + 1; CZ.evenement(k, p); Carnet.remarquer(k, p); }
}
const EQL = new Equilibres();
const eqN = () => rabbits.filter(r => r.alive).length, eqBut = L => L > 30 ? 4 : L > 20 ? 3 : L > 9 ? 2 : 1;
 
 
EQL.brancher();
