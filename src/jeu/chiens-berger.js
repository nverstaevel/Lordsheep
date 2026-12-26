/* ---------- Chiens de berger ---------- */
class ChienDeBerger extends Animal {}
const DNAMES = ['Médor', 'Pataud', 'Rintintin', 'Fidèle', 'Brave', 'Croquette', 'Pilou', 'Bouboule', 'Sultan', 'Gaspard', 'Patapouf', 'Filou', 'Bijou', 'Rantanplan-le-Sage'];
const nearestCol = p => { let c = cols[0]; for (const x of cols) if (x.p.dot(p) > c.p.dot(p)) c = x; return c; };
const tameable = w => !w.gone && !w.flee && (w.act === 0 || w.act === 5 || w.hunger < .35) && !(dens[w.den] && w.p.dot(dens[w.den].p) > Math.cos(.12)) && sheep.some(s => s.alive && s.p.dot(w.p) > Math.cos(.35));
function tameBless(w) {
  if (!cols.length || dogs.length >= MAXD) return;
  if (tameable(w)) {
    w.tame = Math.min(1, (w.tame || 0) + .26 * (w.hunger < .5 ? 1.3 : 1) * (cols.some(c => c.tech.has('paix') && c.p.dot(w.p) > Math.cos(.6)) ? 2 : 1)); stats.tameN++;
    if (w.tame >= 1) return makeDogFrom(w);
    ono(`OUAF ? ${'♥'.repeat(Math.ceil(w.tame * 4))}`, w.p, '#e8b070', .95);
    log(`${w.name} se laisse approcher (${Math.round(w.tame * 100)} %)`, { ui: '#c98a4b' });
  } else if (w.act >= 1 && w.act <= 4 && w.tame) { w.tame = Math.max(0, w.tame - .15); ono('GRRR !', w.p, '#ff5a3c', .8); }
}
function makeDog(o) {
  const d = Object.assign({ id: ++sid, dog: true, name: newName(DNAMES), col: 0, hp: 3, loyal: 1, cd: 0, tg: null, glow: 0, moving: 0, gone: false, bark: 0, herdT: 0, ang: rnd(0, TAU), state: 'patrouille' }, o);
  d.p = d.p.clone(); d.head = d.head ? d.head.clone() : Sphere.capAuHasard(d.p); if (!d.Q) d.Q = new Float32Array(8 * WNA);
  dogs.push(d); return d;
}
function makeDogFrom(w) {
  const c = nearestCol(w.p), ci = cols.indexOf(c);
  w.gone = true; if (selected === w) selected = null;
  const d = makeDog(new ChienDeBerger({ col: ci, p: w.p, head: w.head, Q: Float32Array.from(w.Q), wolfName: w.name }));
  stats.dogs++; d.glow = 1; wayXP(c, 'pac', 2);
  fxBeam(w.p, '#ffd25a'); ono('OUAF ! OUAF !', w.p, '#ffd23f', 1.5);
  log(`${w.name} rejoint ${c.name} : voici ${d.name}, chien de berger !`, c); announce(`${w.name} devient ${d.name}, chien de berger de ${c.name}`);
  for (const s of sheep) if (s.alive && s.p.dot(w.p) > COS_PER) signal(s, .5);
  return d;
}
function dogDie(d, why) {
  if (d.gone) return; d.gone = true; const c = cols[d.col];
  ono('OUAF…', d.p, '#aaaaaa', 1); log(`${d.name} est mort (${why})`, c || null); announce(`${d.name} est mort`);
  for (const s of sheep) if (s.alive && s.p.dot(d.p) > COS_PER) signal(s, -.4);
  if (selected === d) { selected = null; follow = false; }
}
function dogRevert(d) {
  if (d.gone) return; d.gone = true; if (selected === d) { selected = null; follow = false; }
  let den = null; for (const x of dens) if (!den || x.p.dot(d.p) > den.p.dot(d.p)) den = x;
  log(`${d.name} répond à l'appel du Grand Loup et retourne à l'état sauvage !`, cols[d.col] || null); announce(`${d.name} retourne à l'état sauvage`);
  ono('AOUUUH !', d.p, '#ff5a3c', 1.3);
  if (den) { const w = makeWolf(den, d.p, d.Q); w.name = d.wolfName || d.name; w.hunger = 1.2; }
}
function updDog(d, dt) {
  const c = cols[d.col]; if (!c) { d.gone = true; return; }
  d.cd -= dt; d.bark -= dt; d.herdT -= dt; d.moving = 0; d.glow *= Math.max(0, 1 - dt * 1.5);
  const ok = Planete.estTerre, r = protR(c), guard = Math.cos(Math.max(.36, r + .2));
  let w = null, bd = -2;
  for (const o of wolves) if (!o.gone && !o.flee) { const k = o.p.dot(d.p); if ((o.p.dot(c.p) > guard || (k > Math.cos(.15) && o.act >= 1 && o.act <= 4)) && k > bd) { bd = k; w = o; } }
  if (w) {
    d.state = `chasse ${w.name}`;
    if (d.bark <= 0) { d.bark = 4; ono('OUAF !', d.p, '#e8b070', .9); c.alertT = Math.max(c.alertT, 4); }
    if (d.p.dot(w.p) > COS_HIT) {
      if (d.cd <= 0) {
        d.cd = 1.4; w.hp -= 1; w.flee = 4; signal(w, -1); ono('GRRR-OUAF !', w.p, '#ffb13b', 1.1); c.repel++;
        for (const o of wolves) if (o !== w && !o.gone && o.p.dot(w.p) > Math.cos(.4)) { remember(o, w.st, w.act, .7, { who: w.name, ev: 'repoussé' }); signal(o, -.5); }
        if (w.hp <= 0) killWolf(w, 'chien');
        else if (w.hunger > .8 && Math.random() < .35) { d.hp -= 1; ono('KAÏ !', d.p, '#ff5a3c'); if (d.hp <= 0) return dogDie(d, 'tué par les loups'); }
      }
    } else Animal.marcherVers(d, w.p, .085, dt, ok);
    return;
  }
  if (d.herd && (!d.herd.alive || d.herd.wet || d.herd.act === 3 || d.herd.p.dot(c.p) > Math.cos(.2))) d.herd = null;
  if (!d.herd && d.herdT <= 0) {
    for (const s of sheep) if (s.alive && s.col === d.col && !s.wet && s.act !== 3 && s.act !== 6 && s.act !== 11 && (s.act === 0 || Horloge.faitNuit(s.p)) && s.p.dot(c.p) < Math.cos(.26) && s.p.dot(c.p) > Math.cos(.8) && (!d.herd || s.p.dot(d.p) > d.herd.p.dot(d.p))) d.herd = s;
    d.herdT = 2;
  }
  if (d.herd) {
    const s = d.herd; d.state = `ramène ${s.name}`;
    if (d.p.dot(s.p) > Math.cos(.03)) {
      Object.assign(s, { act: 3, st: stateOf(s), actT: 8, done: false, tg: null }); remember(s, s.st, 3, .7, { who: d.name });
      ono('OUAF !', d.p, '#e8b070', .8); d.herd = null; d.herdT = 5;
    } else Animal.marcherVers(d, s.p, .07, dt, ok);
    return;
  }
  d.state = 'patrouille';
  if (!d.tg || Animal.marcherVers(d, d.tg, .035, dt, ok)) { d.ang += rnd(.5, 1.2); const q = Sphere.decaler(c.p, r + .04, d.ang, new V3()); d.tg = ok(q) ? q : Sphere.autourDe(c.p, r, ok, 10); }
}
function dogBless(d) { d.loyal = Math.min(1, d.loyal + .35); d.glow = 1; ono('♥ OUAF !', d.p, '#ffd23f', .9); }

