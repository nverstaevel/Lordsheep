/* ================= v181 : les équilibres =================
   L'herbe nourrit les lapins, les lapins nourrissent les renards. Beaucoup de lapins une année, davantage de renards la suivante ; trop de renards, et les lapins se font rares.
   Alors les fleurs reviennent, parce que plus personne ne les croque. Personne ne commande, et ça tourne. */
const EQL = { on: 1, st: {}, t: 0, an: null, L: [] };
const eqN = () => rabbits.filter(r => r.alive).length, eqBut = L => L > 30 ? 4 : L > 20 ? 3 : L > 9 ? 2 : 1;
function eqVu(k, p) { EQL.st[k] = (EQL.st[k] || 0) + 1; czEvent(k, p); z2See(k, p); }
/* une fois l'an, à l'automne : les renards comptent ce qu'il y a à manger */
function eqSim(dt) { if (!EQL.on || !isCozy() || !ME.on || !ME.m) return; if ((EQL.t -= dt) > 0) return; EQL.t = 4; const E = lkE(); if (!E) return; const n = eqN(); if (ECO.si === 2 && ECO.f > .3 && EQL.an !== ME.m.an) { EQL.an = ME.m.an; const F = Z2.foxes.filter(f => !f.mom && !f.fa), b = eqBut(n); E.F = F.length;
    if (F.length < b && Z2.foxes.length < 6) { const c = find2(q => okDeer(q) && q.dot(CZ.vc) < .6 && Z2.foxes.every(f => angB(f.p, q) > .3) && clW(q) < .3, 500); if (c) { Z2.foxes.push({ p: c, head: randTangent(c), hc: c.clone(), st: 'walk', t: 0, sc: TAILLE.fox, ph: rnd(0, 9), jump: 0, eq_n: 1 }); if (MEI.fox) MEI.fox.cap = Math.max(MEI.fox.cap || 0, Z2.foxes.length); meRelie(); const f = Z2.foxes[Z2.foxes.length - 1]; meDit('🦊', `${f.me ? f.me.n : 'Un renard'} s’est installé${f.me ? meE(f.me) : ''} ici. Il y avait des lapins partout.`, f.me); EQL.n = f; } }
    else if (F.length > b && F.length > 1) { const f = F.find(f => f.eq_n && !f.moving && f.p.dot(CZ.vc) < .5 && !(f.me && (f.me.fav || f.me.co !== undefined))); if (f) { Z2.foxes.splice(Z2.foxes.indexOf(f), 1); if (f.me) { f.me.mo = ME.m.an; meDit('🦊', `${f.me.n} est parti${meE(f.me)}. Plus assez de lapins pour tout le monde.`, f.me); } if (MEI.fox) MEI.fox.cap = Z2.foxes.length; } } }
  const f = EQL.n; if (f && f.p.dot(CZ.vc) > .95) { EQL.n = null; eqVu('eqrenard', f.p); }
  /* l'herbe garde la trace : rase là où ils sont nombreux, en fleurs là où ils manquent */
  if (ECO.si < 2) { const k = n / 24; for (const g of grass) { if (desertAt(g.p)) continue; const r = z2Near(rabbits, g.p, .05); if (r && k > 1.1 && g.amount > .45) g.amount -= .02 * k; else if (!r && k < .55 && !(g.bloom > 0) && g.amount > .5 && Math.random() < .035) { g.bloom = 60; if (g.p.dot(CZ.vc) > .96) eqVu('eqfleurs', g.p); } } }
  if (n > 28 && !EQL.b && ECO.si === 1) { const r = rabbits.find(r => r.alive && r.p.dot(CZ.vc) > .96); if (r) { EQL.b = 1; eqVu('eqlapins', r.p); } } else if (n < 18) EQL.b = 0; }
RG.push({ k: 'EQL', reset() { EQL.st = {}; EQL.an = null; EQL.n = null; EQL.b = 0; }, sim: eqSim, frame() {} });
