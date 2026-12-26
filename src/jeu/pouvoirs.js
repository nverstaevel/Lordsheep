/* ---------- Pouvoirs ---------- */
const baitGeo = Forme.assembler([
  [Forme.sphere(0.07, 10, 8), '#ffd23f', Forme.placeSimple(0.06, 0.1, 0)],
  [Forme.sphere(0.07, 10, 8), '#ffd23f', Forme.placeSimple(-0.04, 0.1, 0.05)],
  [Forme.sphere(0.07, 10, 8), '#ffd23f', Forme.placeSimple(-0.04, 0.1, -0.05)],
  [Forme.cylindre(0.012, 0.012, 0.12, 6), '#3f9a3c', Forme.placeSimple(0, 0.03, 0)]
]);
const decoyMat = Forme.matiereBD({ vertexColors: true, color: '#b9a0ff', transparent: true, opacity: 0.8 });
const haloGeo = new THREE.TorusGeometry(0.17, 0.035, 8, 24);
haloGeo.rotateX(Math.PI / 2);
const halo = Forme.contour(new THREE.Mesh(haloGeo, Forme.matiereBD({ color: '#ffd23f' })), 1.25);
halo.visible = false;
scene.add(halo);
function popDecoy(d) {
  if (d.t <= 0) return;
  d.t = 0;
  fxPuff(d.p, '#b9a0ff');
}
function gainFaith(d) {
  const m0 = foi;
  foi = clamp(foi + d, 0, 100);
  if (foi > m0) compteurs.gain += foi - m0;
  const k = Math.round(foi - m0);
  if (!k) return;
  const el = document.createElement('b');
  el.className = 'fgain ' + (k > 0 ? 'up' : 'dn');
  el.textContent = (k > 0 ? '+' : '−') + Math.abs(k);
  $('faith').appendChild(el);
  setTimeout(() => el.remove(), 1300);
}
function lesson(p, list, good, n, nw) {
  const tally = new Map();
  for (const e of list)
    if (e.chg && e.chg.t === T) {
      const k = (e.wolf ? 'w' : 's') + e.chg.i;
      const x = tally.get(k) || { wolf: !!e.wolf, i: e.chg.i, n: 0 };
      x.n++;
      tally.set(k, x);
    }
  const top = [...tally.values()].sort((a, b) => b.n - a.n).slice(0, 3);
  const wx = {};
  for (const e of list)
    if (!e.wolf && e.chg && e.chg.t === T) {
      const k = wayOf(e.chg.i % NA),
        c = colonies[e.col];
      if (!k || !c) continue;
      const v = good ? (c.tech.has('paix') ? 1.5 : 1) : -0.7;
      wayXP(c, k, v);
      wx[k] = (wx[k] || 0) + v;
    }
  {
    const ks = Object.keys(wx).sort((a, b) => Math.abs(wx[b]) - Math.abs(wx[a]));
    ks.slice(0, 2).forEach((k, j) =>
      setTimeout(
        () =>
          onomatopee(
            `${wx[k] > 0 ? '+' : '−'}${Math.max(1, Math.round(Math.abs(wx[k])))} ${WAYS[k].n.toUpperCase()}`,
            p,
            WAYS[k].c,
            0.85 - j * 0.1
          ),
        650 + j * 450
      )
    );
  }
  if (good) {
    const sh = top.find(x => !x.wolf);
    compteurs.lastLesson = sh ? sh.i : null;
    if ([...tally.values()].some(x => !x.wolf && x.i % NA === 12)) compteurs.hayBless = (compteurs.hayBless || 0) + 1;
  }
  const head = `${good ? 'TADAAA !' : 'BRAOUM !'} ${n + nw ? `${plural(n, 'mouton')}${nw ? ` et ${plural(nw, 'loup')}` : ''} ${good ? 'retiennent' : 'regrettent'} :` : 'Personne n’a rien vu…'}`;
  const html =
    `<b>${esc(head)}</b>` +
    top
      .map(x => {
        const na = x.wolf ? WNA : NA;
        return `<span class="ln">${strip((x.i / na) | 0, x.i % na, good ? 1 : -1, x.wolf)} × ${x.n}</span>`;
      })
      .join('');
  card(html, p, good ? '' : 'bad');
  if (top.length) {
    const x = top[0],
      na = x.wolf ? WNA : NA,
      t = `${cap((x.wolf ? wctxTxt : ctxTxt)((x.i / na) | 0))}, ${(x.wolf ? WACTS : ACTS)[x.i % na]}`;
    announce(`${good ? 'Bénédiction' : 'Foudre'} : surtout « ${t} »`);
    return t;
  }
  announce(good ? 'Bénédiction sans témoin.' : 'Foudre sans témoin.');
  return null;
}
function envBless(p) {
  if (catastrophes.bless2(p)) return;
  let tf = 0,
    gf = 0,
    ext = 0,
    sf = 0;
  for (const t of arbres)
    if (t.p.dot(p) > Math.cos(0.07)) {
      if (t.fire > 0) {
        t.fire = 0;
        ext++;
        continue;
      }
      if (t.burnt) continue;
      t.bloom = 45;
      t.amt = Math.min(3, Math.max(t.amt, 1) + 0.8);
      t.vig = Math.min(4, t.vig + 1);
      t.deadT = 0;
      tf++;
    }
  for (const g of herbes)
    if (g.p.dot(p) > Math.cos(0.08)) {
      if (g.fire > 0) {
        g.fire = 0;
        ext++;
        continue;
      }
      g.bloom = 60;
      g.amount = 1;
      g.hp = 1;
      g.low = 0;
      gf++;
    }
  for (const so of soils)
    if (so.p.dot(p) > Math.cos(0.1)) {
      so.t = Math.max(so.t, 30);
      for (let i = 0; i < 3; i++) {
        const q = pick(so.pts);
        if (Planete.convientALHerbe(q) && !herbes.some(g => g.p.dot(q) > Math.cos(0.016))) {
          const g = teintesDeNuit.herbe(q, 0.9);
          if (g) g.wheat = so;
        }
      }
      sf++;
    }
  for (const c of colonies)
    if (c.field && c.field.sown && c.field.g < 1 && c.field.p.dot(p) > Math.cos(0.12)) {
      c.field.g = Math.min(0.99, c.field.g + 0.3);
      sf++;
    }
  if (tf && arbres.length < MAXT)
    for (let i = 0; i < 2; i++) {
      const q = Sphere.autourDe(
        p,
        0.06,
        q => okTree(q) || (Planete.altitude(q) > 0.03 && Planete.altitude(q) < 0.12 && !Planete.estPolaire(q) && !Planete.estDesert(q)),
        12
      );
      if (q && !arbres.some(o => o.p.dot(q) > Math.cos(0.028)) && !safeFromFire(q)) {
        addRes(arbres, MAXT, q, 0.15);
        arbres[arbres.length - 1].sap = true;
      }
    }
  if (gf)
    for (let i = 0; i < 2; i++) {
      const q = Sphere.autourDe(p, 0.06, q => Planete.convientALHerbe(q) && !herbes.some(o => o.p.dot(q) > Math.cos(0.03)), 12);
      if (q) {
        const g = teintesDeNuit.herbe(q, 0.8);
        if (g) g.bloom = 40;
      }
    }
  for (const s of moutons)
    if (s.alive && s.job === 1 && s.patch && s.patch.wheat && s.p.dot(p) > Math.cos(0.28) && !colonies[s.col].tech.has('agri')) {
      const c = colonies[s.col];
      c.wheatEat = (c.wheatEat || 0) + 1.5;
    }
  if (ext) {
    compteurs.ext = (compteurs.ext || 0) + 1;
    natAdd('feu', -0.04);
    onomatopee('PSCHHH !', p, '#cfe6ff', 1.1);
    ecrireAuJournal(`Votre bénédiction éteint ${plural(ext, 'foyer')}`);
  }
  if (tf + gf) natAdd('vie', 0.02);
  if (gf) natAdd('sol', -0.05);
  if (tf + gf + sf) {
    lancerGerbe(0, p, ['#ff8fc0', '#ffffff', '#ffe14a', '#c89bff'], 18, 1.2, 1.6, 1.6, 0.05, 0.6);
    setTimeout(() => onomatopee(tf ? 'FLORAISON !' : sf ? 'ÇA POUSSE !' : 'FLEURS !', p, '#ff8fc0', 0.95), 350);
  }
  compteurs.envBless = (compteurs.envBless || 0) + (tf + gf + sf + ext ? 1 : 0);
}
function envBolt(p) {
  if (envBolt2(p)) return;
  let lit = 0,
    rk = 0;
  const t0 = Sphere.plusProche(arbres, p, 0.06, t => t.amt >= 0.3 && !(t.fire > 0));
  if (t0 && ignite(t0, true)) lit++;
  if (!lit) {
    const g0 = Sphere.plusProche(herbes, p, 0.05, g => !(g.fire > 0));
    if (g0 && ignite(g0)) lit++;
  }
  for (const r of rochers)
    if (r.p.dot(p) > Math.cos(0.05)) {
      r.amt += 3;
      rk++;
      lancerGerbe(0, r.p, ['#bdb6aa', '#8f887e'], 10, 1.3, 1.4, 1, 0.07, 3);
    }
  for (const c of colonies)
    if (c.field && c.field.p.dot(p) > Math.cos(0.09) && (c.field.sown || c.field.g)) {
      c.field.sown = false;
      c.field.g = 0;
      c.field.stock = 0;
      ecrireAuJournal(`La foudre ravage le champ de ${c.name}`, c);
    }
  if (lit) {
    natAdd('feu', t0 ? 0.1 : 0.05);
    onomatopee('AU FEU !', p, '#ff6a1f', 1.3);
    ecrireAuJournal(t0 ? 'La foudre embrase un arbre : le feu va se propager' : "La foudre embrase l'herbe");
  }
  if (rk) {
    setTimeout(() => onomatopee('CRAAAC !', p, '#d8d2c8', 1.1), 300);
    ecrireAuJournal(`La foudre fend ${plural(rk, 'rocher')} : de la pierre à tailler`);
  }
}
