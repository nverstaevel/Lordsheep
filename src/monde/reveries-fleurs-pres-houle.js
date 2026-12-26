/* ================= Rêveries : les fleurs des prés, la houle, les rafales dans les branches, les méduses, la poussière de lumière, et de nouvelles rencontres ================= */
class Reveries {
  fl = [];
  duel = null;
  duelT = 50;
  jelly = [];
  motes = [];
  surfT = 4;
  goldT = 0;
  n = {};

  plusProche(p, r, exc) {
    let best = null,
      bd = -1;
    const cr = Math.cos(r);
    for (const f of this.fl) {
      if (f.b < 0.6 || f.o < 0.5) continue;
      const d = f.p.dot(p);
      if (d < cr || (exc && d > 0.9999995)) continue;
      const s = d + Math.random() * 0.002;
      if (s > bd) {
        bd = s;
        best = f;
      }
    }
    return best;
  }

  dessiner(rdt, now) {
    const vc = contemplation.vc,
      cv = Math.cos(0.62);
    let i = 0;
    for (const f of this.fl) {
      if (f.b < 0.04 || f.p.dot(vc) < cv || i >= FLN) continue;
      f.o += (jdOuvre(f) * (orages.ev && orages.ev.k === 'orage' && orages.vis > 0.3 ? 0.4 : 1) - f.o) * Math.min(1, rdt * 0.6);
      orages.vitesse(f.p, _v5);
      const ws = leVent,
        g = czGustAt(f.p),
        sw = Math.sin(now * (1.8 + ws * 0.9) + f.ph - f.p.dot(WVD) * 22);
      const bend = f.lean + ws * 0.09 + sw * (0.05 + ws * 0.07) + g * 0.45,
        sc = f.sc * Math.min(1, f.b * 1.3);
      Dessin.repereEn(
        f.p,
        _v5,
        Planete.rayonDuSol(f.p) - 0.004,
        sc,
        bend,
        Math.sin(now * 1.3 + f.ph * 2) * 0.05 * ws,
        0,
        Math.min(1, f.b * 1.2)
      );
      flStemM.setMatrixAt(i, _zM);
      const op = clamp(f.o, 0, 1),
        bl = clamp((f.b - 0.25) / 0.75, 0, 1),
        hs = bl * (0.35 + 0.65 * op);
      const js = jdSoleil(f, rdt);
      _zW
        .makeTranslation(0, 0.1 * Math.min(1, f.b * 1.2), 0)
        .multiply(js)
        .multiply(_zR.makeRotationX(bend * 0.6 + (1 - op) * 0.3))
        .multiply(_m5.makeRotationY(f.ph))
        .multiply(_lm.makeScale(hs || 1e-4, (bl || 1e-4) * (1 + (1 - op) * 1.6), hs || 1e-4));
      flPetM.setMatrixAt(i, _zR.multiplyMatrices(_zM, _zW));
      flPetM.setColorAt(i, f.col);
      _zW
        .makeTranslation(0, 0.1 * Math.min(1, f.b * 1.2), 0)
        .multiply(js)
        .multiply(_lm.makeScale(hs || 1e-4, hs || 1e-4, hs || 1e-4));
      flCenM.setMatrixAt(i, _zR.multiplyMatrices(_zM, _zW));
      flCenM.setColorAt(i, f.cc);
      i++;
    }
    flStemM.count = flPetM.count = flCenM.count = i;
    if (flPetM.instanceColor) flPetM.instanceColor.needsUpdate = true;
    if (flCenM.instanceColor) flCenM.instanceColor.needsUpdate = true;
    if (i > 25 && this.fl.some(f => f.b > 0.7 && f.o > 0.7 && f.p.dot(vc) > Math.cos(0.25))) Carnet.inscrire('flower');
  }

  contexteProche(C, vc) {
    const near = (a, r) => a.some(x => x.p.dot(vc) > Math.cos(r));
    const h = Planete.altitude(vc),
      nd = vc.dot(directionDuSoleil);
    eaCtx(C, vc);
    ceCtx(C, vc);
    alCtx(C, vc);
    rcCtx(C, vc);
    ocCtx(C, vc);
    savaneEtLagune.contexte(C, vc);
    naissances.contexte(C, vc);
    petitsMondesDeNuit.contexte(C, vc);
    Object.assign(C, {
      suri: !!vieDesSuricates.C && vieDesSuricates.C.p.dot(vc) > Math.cos(0.25) && vieDesSuricates.C.S.some(zsOut),
      grillon: !!grillons.near,
      ruche: vieDesAbeilles.H.some(h => h.act && h.p.dot(vc) > Math.cos(0.25)),
      sardine: vieDesBancs.S.some(S => S.p.dot(vc) > Math.cos(0.28)),
      ants: vieDesFourmis.nests.some(N => N.A.length > 5 && N.p.dot(vc) > Math.cos(0.25)),
      flowers: this.fl.filter(f => f.b > 0.7 && f.p.dot(vc) > Math.cos(0.25)).length > 12,
      waves: h < 0.02 && h > -0.05 && orages.s > 0.95,
      jelly: near(this.jelly, 0.3),
      gold: nd > -0.02 && nd < 0.22,
      bluehour: nd < 0.02 && nd > -0.12,
      duel: !!this.duel && this.duel.st !== 'go',
      lambplay: betes.flock.some(s => s.play && s.p.dot(vc) > Math.cos(0.3)),
      honey: betes.bears.some(b => b.honey && b.st === 'scratch')
    });
  }

  signaler(L) {
    ruPOI(L);
    eaPOI(L);
    cePOI(L);
    alPOI(L);
    rcPOI(L);
    ocPOI(L);
    savaneEtLagune.signaler(L);
    naissances.signaler(L);
    pmPOI(L);
    petitesFamilles.signaler(L);
    grandeNuitDHiver.signaler(L);
    grandPrintemps.signaler(L);
    grandEte.signaler(L);
    grandAutomne.signaler(L);
    savane.signaler(L);
    bushAustralien.signaler(L);
    jungle.signaler(L);
    for (const g of REGISTRE) if (g.poi) g.poi(L);
    for (const m of relief.L) if (m.top) L.push({ k: 'mont', p: m.top, d: 17, w: 2.4 });
    if (vieDesSuricates.C && vieDesSuricates.C.S.some(s => s.st !== 'in'))
      L.push({ k: 'suri', p: vieDesSuricates.C.f, d: 14, w: vieDesSuricates.C.al > 0 ? 6 : vieDesSuricates.C.sun > 4 ? 7 : 4 });
    for (const P of grillons.P) if (P.on) L.push({ k: 'grillon', p: P.c, d: 13.8, w: P.sy > 0.85 ? 4 : 2 });
    if (vieDesPlantes.on) {
      for (const s of betes.squirrels) if (s.st === 'ground' && (s.nut || s.find)) L.push({ k: 'nut', p: s.p, d: 14, w: 5 });
      const t = arbres.find(t => t.sap && t.nut);
      if (t) L.push({ k: 'sprout', p: t.p, d: 14, w: 2.5 });
      const f = betes.foxes.find(f => f.sc < 1.2);
      if (f && f.st !== 'sleep') L.push({ k: 'kit', p: f.p, d: 14.2, w: 5 });
    }
    for (const h of vieDesAbeilles.H)
      L.push({ k: 'ruche', p: h.p, d: 14.1, w: h.kind === 'essaim' ? 7 : h.dance > 1 ? 4 : h.act ? 1.8 : 0.3 });
    for (const S of vieDesBancs.S)
      L.push({
        k: 'sardine',
        p: S.p,
        d: 14.4,
        w: S.al > 0.15 || betes.dolph.some(p => p.hunt === S) ? 7.5 : Math.abs(S.rot) > 0.7 ? 4.5 : 1.8
      });
    for (const N of vieDesFourmis.nests) if (N.A.length > 3) L.push({ k: 'ants', p: N.p, d: 13.8, w: N.load > 6 ? 4.5 : 1.4 });
    for (const w of betesDesPays.wps) if (w.st === 'ant') L.push({ k: 'antpic', p: w.p, d: 13.8, w: 7 });
    for (const g of betes.hogs) if (g.near) L.push({ k: 'anthog', p: g.p, d: 13.8, w: 6 });
    const M = contemplation.flocks.find(f => f.murm && f.st === 'fly');
    if (M) L.push({ k: 'murm', p: M.p, d: 18, w: 7 });
    if (contemplation.ffR > 0.8 && contemplation.ff.length > 14) L.push({ k: 'ffsync', p: contemplation.ff[0].p, d: 14.5, w: 4 });
    const D = this.duel;
    if (D && D.st !== 'go') L.push({ k: 'duel', p: D.m, d: 14.5, w: 7 });
    const s = betes.flock.find(s => s.play);
    if (s) L.push({ k: 'lambs', p: s.p, d: 14.5, w: 4 });
    for (const b of betes.bears) if (b.honey && b.st === 'scratch') L.push({ k: 'honey', p: b.p, d: 14.5, w: 6 });
  }

  raconter() {
    const L = [];
    for (const g of REGISTRE) if (g.look) g.look(L);
    jungle.raconter(L);
    bushAustralien.raconter(L);
    savane.raconter(L);
    grandAutomne.raconter(L);
    grandEte.raconter(L);
    grandPrintemps.raconter(L);
    grandeNuitDHiver.raconter(L);
    petitesFamilles.raconter(L);
    if (eauDuMonde.G) L.push({ k: 'goutte', p: eauDuMonde.G.p, t: eauDuMonde.G.t });
    ruLook(L);
    eaLook(L);
    if (cercleDeVie.on) ceLook(L);
    if (alliances.on) alLook(L);
    if (recif.on) rcLook(L);
    if (ocean.on) ocLook(L);
    if (savaneEtLagune.on) savaneEtLagune.raconter(L);
    if (naissances.on) naissances.raconter(L);
    if (petitsMondesDeNuit.on) petitsMondesDeNuit.raconter(L);
    for (const m of relief.L) if (m.top) L.push({ k: 'mont', p: m.top, t: mtSay(m) });
    for (const d of sousBois.D)
      if (!d.gone && !d.hid)
        L.push({
          k: 'libel',
          p: d.p,
          t: d.st === 'pose' ? 'Une libellule se repose sur un roseau' : 'Une libellule patrouille au-dessus de la mare'
        });
    for (const s of vieDesManchots.seals)
      L.push({
        k: 'seal',
        p: s.p,
        t:
          s.st === 'ice'
            ? 'Un phoque fait la sieste, le ventre au frais'
            : s.st === 'chasse'
              ? 'Le phoque a vu les manchots'
              : 'Un phoque file entre deux eaux'
      });
    if (vieDesSuricates.C)
      for (const s of vieDesSuricates.C.S)
        if (s.st !== 'in')
          L.push({
            k: 'suri',
            p: s.p,
            t:
              s.st === 'mob'
                ? 'Tous ensemble, face au cobra'
                : s.st === 'guard'
                  ? 'La sentinelle. Tant qu’elle fredonne, tout va bien'
                  : s.st === 'run'
                    ? 'Aux terriers !'
                    : s.st === 'peek'
                      ? 'Un museau, deux yeux : la voie est libre ?'
                      : s.st === 'bask'
                        ? 'Un suricate se chauffe le ventre au soleil'
                        : s.st === 'beg'
                          ? 'Un petit réclame sa part'
                          : s.st === 'dig'
                            ? 'Un suricate creuse, tranquille : quelqu’un veille'
                            : s.st === 'up'
                              ? 'Personne ne veille, alors il regarde lui-même'
                              : 'Un suricate trottine'
          });
    for (const P of grillons.P)
      if (P.on)
        for (const g of P.G)
          L.push({
            k: 'grillon',
            p: g.p,
            t:
              g.q > 0
                ? 'Chut… il vous a entendu'
                : P.sy > 0.85
                  ? `Le pré chante d’une seule voix : ${Math.round(P.bpm)} chants par minute`
                  : 'Un grillon cherche le tempo des autres'
          });
    if (vieDesPlantes.on) {
      for (const s of betes.squirrels)
        if (s.st === 'ground' && (s.nut || s.find))
          L.push({
            k: 'squirrel',
            p: s.p,
            t: s.nut ? 'Un écureuil cherche où cacher sa noisette' : 'Un écureuil se souvient : c’était par ici'
          });
      for (const t of arbres) if (t.sap && t.nut) L.push({ k: 'tree', p: t.p, t: 'Une jeune pousse : une noisette oubliée' });
    }
    for (const h of vieDesAbeilles.H)
      L.push({
        k: 'bee',
        p: h.p,
        t:
          h.kind === 'essaim'
            ? 'Un essaim en grappe : ses éclaireuses votent pour une maison'
            : !h.act
              ? 'La ruche dort, serrée autour de son miel'
              : h.dance
                ? 'Une abeille danse : elle dit où sont les fleurs'
                : 'Une ruche bourdonne au bout de sa branche'
      });
    for (const S of vieDesBancs.S)
      L.push({
        k: 'sardine',
        p: S.p,
        t:
          S.fear > 0
            ? 'Le banc se met en boule : difficile de choisir une proie'
            : Math.abs(S.rot) > 0.6
              ? 'Un tourbillon de sardines'
              : Horloge.faitNuit(S.p)
                ? 'La nuit, le banc se relâche et le plancton s’allume'
                : 'Un banc de sardines, toutes au même cap'
      });
    for (const N of vieDesFourmis.nests) {
      L.push({
        k: 'ant',
        p: N.p,
        t: N.home
          ? Planete.pleut(N.p)
            ? 'Il pleut : les fourmis sont rentrées'
            : ecosysteme.si === 3
              ? 'La fourmilière dort sous le froid'
              : 'La fourmilière, portes closes pour la nuit'
          : N.load > 6
            ? 'Une fourmilière en plein travail'
            : 'Une fourmilière. Quelques éclaireuses cherchent'
      });
      for (const f of N.food)
        if (f.k !== 'reste')
          L.push({
            k: 'ant',
            p: f.p,
            t:
              f.k === 'fruit'
                ? f.told
                  ? 'Un fruit mûr, que les fourmis emportent miette par miette'
                  : 'Un fruit tombé. Aucune fourmi ne l’a encore trouvé, ou presque'
                : 'Des graines, que les fourmis vont semer sans le vouloir'
          });
    }
    const D = this.duel;
    if (D && D.st !== 'go')
      L.push({
        k: 'deer',
        p: D.m,
        t:
          D.st === 'face'
            ? 'Deux cerfs se toisent, bois contre bois'
            : D.st === 'push'
              ? 'Les deux cerfs poussent, front contre front'
              : 'Clac ! Deux cerfs croisent leurs bois'
      });
    for (const s of betes.flock) if (s.play) L.push({ k: 'sheep', p: s.p, t: 'Deux agneaux jouent à chat autour de leur mère' });
    for (const b of betes.bears)
      if (b.honey && b.st === 'scratch')
        L.push({
          k: 'bear',
          p: b.p,
          t: b.hive ? 'L’ours a la patte dans la ruche. La ruche n’est pas d’accord' : 'L’ours a trouvé du miel… et les abeilles aussi'
        });
    for (const j of this.jelly) L.push({ k: 'jelly', p: j.p, t: 'Une méduse luit sous la vague' });
    return L;
  }
}
var reveries = new Reveries();
const _v5 = new V3(),
  _v5b = new V3(),
  WVD = new V3(1, 0, 0),
  _m5 = new THREE.Matrix4();
/* la vague de rafale : une onde qui traverse la vue dans le sens du vent */
const czGustAt = p => (enContemplation() ? orages.gust * Math.pow(Math.max(0, Math.sin(anim * 1.1 - p.dot(WVD) * 14)), 3) : 0);
/* --- fleurs --- */
const FLN = 1100,
  FLS = [
    { n: 'pâquerette', c: ['#ffffff', '#fff3e6'], cc: '#f5c518', s: [1, 0.8, 0.3, 0], z: 0.85 },
    { n: 'bouton d’or', c: ['#ffd23f', '#ffe066'], cc: '#e08a1a', s: [1, 0.6, 0.1, 0], z: 0.85 },
    { n: 'coquelicot', c: ['#e8332a', '#ff5040'], cc: '#2a1a1a', s: [0.25, 1, 0.3, 0], z: 1.15 },
    { n: 'bleuet', c: ['#4a7fe0', '#6c95f0'], cc: '#2a3a8a', s: [0.1, 1, 0.45, 0], z: 1 },
    { n: 'primevère', c: ['#ff9ad0', '#ffc0e0'], cc: '#ffe066', s: [1, 0.45, 0, 0], z: 0.95 },
    { n: 'aster', c: ['#b98cff', '#9a6ae0'], cc: '#ffd23f', s: [0, 0.4, 1, 0], z: 1.05 }
  ];
const MR = (x, y, z, sx, sy, sz, rx, ry) =>
  new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')), new V3(sx, sy, sz));
const flStemM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0035, 0.005, 0.1, 4), '#4e9a3a', Forme.placeSimple(0, 0.05, 0)],
    [Forme.sphere(0.012, 5, 4), '#5fb84a', Forme.placeSimple(0.012, 0.035, 0, 1.4, 0.25, 0.6)],
    [Forme.sphere(0.012, 5, 4), '#5fb84a', Forme.placeSimple(-0.011, 0.058, 0, 1.4, 0.25, 0.6)]
  ]),
  FLN,
  0
);
const flPetM = Forme.enNombreAvecContour(
  Forme.assembler(
    Array.from({ length: 6 }, (_, i) => {
      const a = (i * TAU) / 6;
      return [Forme.sphere(0.013, 6, 4), '#ffffff', MR(Math.cos(a) * 0.017, 0.002, Math.sin(a) * 0.017, 1.35, 0.28, 0.7, -0.25, -a)];
    })
  ),
  FLN,
  0.003
);
const flCenM = Forme.enNombreAvecContour(
  Forme.assembler([[Forme.sphere(0.009, 6, 5), '#ffffff', Forme.placeSimple(0, 0.004, 0, 1, 0.6, 1)]]),
  FLN,
  0
);

function fl3Start() {
  reveries.fl = [];
  const n0 = SUR_TELEPHONE ? 70 : 115;
  for (let k = 0; k < n0 && reveries.fl.length < FLN - 14; k++) {
    const c = Sphere.chercherLieu(q => Planete.convientAuxFleurs(q) && Planete.bruitDeForet(q) < 0.3, 300);
    if (!c) continue;
    const sp = Math.floor(Math.random() * FLS.length),
      n = Math.floor(rnd(5, 13));
    for (let i = 0; i < n; i++) {
      const p = Sphere.autourDe(c, 0.04 * Math.sqrt(Math.random()) + 0.004, Planete.convientAuxFleurs, 6);
      if (!p) continue;
      const s = Math.random() < 0.18 ? Math.floor(Math.random() * FLS.length) : sp,
        S = FLS[s];
      reveries.fl.push({
        p,
        sp: s,
        sc: rnd(1.05, 1.5) * S.z,
        ph: rnd(0, 9),
        b: S.s[ecosysteme.si] * (ecosysteme.snow > 0.3 ? 0 : 1),
        o: 1,
        col: new THREE.Color(pick(S.c)).lerp(new THREE.Color('#ffffff'), rnd(0, 0.15)),
        cc: new THREE.Color(S.cc),
        lean: rnd(-0.12, 0.12)
      });
    }
  }
}
const flTop = f => 0.1 * f.sc * f.b + 0.012;

function fl3Sim(dt) {
  for (const f of reveries.fl) {
    const tg = ecosysteme.snow > 0.3 ? 0 : FLS[f.sp].s[ecosysteme.si];
    f.b += (tg - f.b) * Math.min(1, dt * 0.07);
  }
}

/* le papillon file vers une fleur et s'y pose */
function fl3Seek(b, rdt) {
  const f = b.go;
  if (!f || f.b < 0.5 || (b.goT = (b.goT || 0) + rdt) > 12) {
    b.go = null;
    b.goT = 0;
    return;
  }
  _v5.copy(f.p).sub(b.p).addScaledVector(b.p, -b.p.dot(_v5));
  if (_v5.lengthSq() > 1e-12)
    b.h
      .lerp(_v5.normalize(), Math.min(1, rdt * 3))
      .addScaledVector(b.p, -b.p.dot(b.h))
      .normalize();
  Animal.faireAvancer(b, 0.024, rdt);
  if (b.p.dot(f.p) > Math.cos(0.004)) {
    b.p.copy(f.p);
    b.fl = f;
    b.go = null;
    b.goT = 0;
    b.land = rnd(4, 9);
    Carnet.remarquer('nectar', b.p);
  }
}
/* --- les vagues : un nuancier de la côte, cuit une fois --- */
function wvBake() {
  const _wvU = new V3(),
    _wvW = new V3(),
    _wvQ = new V3(),
    E = waterGeo.attributes.aPe,
    P = waterGeo.attributes.position,
    A = waterGeo.attributes.aSh,
    q = new V3();
  for (let i = 0; i < P.count; i++) {
    q.fromBufferAttribute(P, i).normalize();
    const h0 = (A.array[i * 2] = Planete.altitude(q));
    if (Math.abs(h0) < 0.03) {
      const u = _wvU.set(q.z, 0, -q.x);
      if (u.lengthSq() < 1e-6) u.set(1, 0, 0);
      u.normalize();
      _wvW.crossVectors(q, u);
      const g = (a, d) => Planete.altitude(_wvQ.copy(q).addScaledVector(a, d).normalize()),
        z = 0.028;
      E.array[i] = Math.hypot(g(u, z) - g(u, -z), g(_wvW, z) - g(_wvW, -z)) / (2 * z * R);
    } else E.array[i] = 0.05;
    A.array[i * 2 + 1] = Planete.estPolaire(q) ? 0.15 : 1;
  }
  A.needsUpdate = E.needsUpdate = true;
  vagues.f.value = 1;
}
function wvTick(rdt) {
  const cz = enContemplation();
  vagues.t.value = anim;
  const a = cz ? 0.009 + Math.min(1.6, orages.s) * 0.007 + (orages.ev && orages.ev.k === 'orage' ? 0.004 : 0) : 0.008;
  vagues.a.value += (a - vagues.a.value) * Math.min(1, rdt);
  vagues.c.value += ((cz ? clamp((orages.s - 0.75) * 0.7, 0.08, 0.7) : 0.1) - vagues.c.value) * Math.min(1, rdt);
  if (!cz) vagues.f.value = 0;
  if (cz) orages.vitesse(contemplation.vc, WVD).normalize();
}
/* --- méduses lumineuses --- */
const jlGeo = Forme.assembler([
  [new THREE.SphereGeometry(0.05, 12, 6, 0, TAU, 0, Math.PI / 2), '#ffffff', Forme.placeSimple(0, 0, 0, 1, 0.8, 1)],
  ...[0, 1, 2, 3, 4].map(i => [
    Forme.cylindre(0.003, 0.001, 0.09, 3),
    '#ffffff',
    Forme.placeSimple(Math.cos(i * 1.26) * 0.028, -0.045, Math.sin(i * 1.26) * 0.028)
  ])
]);
const jlM = Forme.enNombre(
  jlGeo,
  16,
  new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, ...LUEUR, depthWrite: false })
);
Z2M.push(jlM);
const z5Mote = czPoints(150, 0.2);
function z5Frame(rdt, now) {
  const vc = contemplation.vc,
    nd = vc.dot(directionDuSoleil),
    night = nd < -0.06;
  /* méduses */
  const J = reveries.jelly,
    jw = night && ecosysteme.si !== 3 ? (SUR_TELEPHONE ? 8 : 14) : 0;
  if (J.length < jw && Math.random() < rdt * 1.5) {
    const q = Sphere.autourDe(
      vc,
      0.3,
      q => {
        const h = Planete.altitude(q);
        return h < -0.012 && !Planete.estGelee(q) && !Planete.estPolaire(q);
      },
      8
    );
    if (q)
      J.push({
        p: q,
        h: Sphere.capAuHasard(q),
        t: 0,
        life: rnd(30, 60),
        ph: rnd(0, 9),
        c: new THREE.Color(pick(['#ff7ad9', '#7af0ff', '#b98cff', '#9affc8'])),
        k: 0
      });
  }
  let i = 0;
  for (const j of J) {
    j.t += rdt;
    const gone = j.t > j.life || !jw || j.p.dot(vc) < Math.cos(0.5);
    j.k = clamp(j.k + (gone ? -rdt * 0.5 : rdt * 0.4), 0, 1);
    if (gone && j.k <= 0) {
      j.dead = true;
      continue;
    }
    const pu = Math.max(0, Math.sin(now * 1.6 + j.ph));
    Animal.faireTourner(j, Math.sin(now * 0.2 + j.ph) * rdt * 0.3);
    const nq = _v5
      .copy(j.p)
      .addScaledVector(j.h, (0.002 + pu * 0.004) * rdt)
      .normalize();
    if (Planete.altitude(nq) < -0.008) j.p.copy(nq);
    else Animal.faireTourner(j, 2);
    Dessin.repereEn(j.p, Dessin.tourDeFace(j.p, j.h), R + 0.004 + 0.012 * Math.sin(now * 0.8 + j.ph), 1.9 * j.k, 0, 0, 0, 1 - pu * 0.25);
    _zM.scale(_v5b.set(1 + pu * 0.15, 1, 1 + pu * 0.15));
    jlM.setMatrixAt(i, _zM);
    jlM.setColorAt(i, _zc.copy(j.c).multiplyScalar((0.6 + 0.5 * pu) * j.k));
    i++;
    if (j.k > 0.6 && j.p.dot(vc) > Math.cos(0.22)) Carnet.inscrire('jelly');
  }
  reveries.jelly = J.filter(j => !j.dead);
  jlM.count = i;
  if (jlM.instanceColor) jlM.instanceColor.needsUpdate = true;
  /* poussière de lumière : d'or à l'heure dorée, feux follets bleus la nuit près des bois */
  const gold = nd > -0.02 && nd < 0.3 && !(orages.ev && orages.vis > 0.3),
    M5 = reveries.motes,
    mw = ((gold ? 70 : night ? 45 : ecosysteme.si <= 1 ? 18 : 0) * (SUR_TELEPHONE ? 0.6 : 1)) | 0;
  if (M5.length < mw && Math.random() < rdt * 25) {
    const q = Sphere.autourDe(
      vc,
      0.3,
      q =>
        Planete.altitude(q) > NIVEAU_DES_TERRES &&
        !Planete.estPolaire(q) &&
        (gold || !night || Planete.bruitDeForet(q) > 0.05 || Math.random() < 0.3),
      5
    );
    if (q)
      M5.push({
        p: q,
        r: Planete.rayonDuSol(q) + rnd(0.05, gold ? 0.9 : 0.5),
        t: 0,
        life: rnd(5, 10),
        ph: rnd(0, 9),
        v: rnd(0.015, 0.05),
        c: gold
          ? [1, rnd(0.72, 0.9), rnd(0.4, 0.6)]
          : night
            ? pick([
                [0.45, 0.9, 1],
                [0.7, 0.55, 1],
                [0.5, 1, 0.8]
              ])
            : [1, 1, 0.85],
        g: gold ? 1 : night ? 2 : 0
      });
  }
  const P = z5Mote.geometry.attributes.position.array,
    Cc = z5Mote.geometry.attributes.color.array;
  let n = 0;
  for (const m of M5) {
    m.t += rdt;
    if (m.t > m.life || n >= 150) {
      m.dead = true;
      continue;
    }
    orages.vitesse(m.p, _v5);
    m.p.addScaledVector(_v5, rdt * 0.006 * orages.s);
    Sphere.repere(m.p);
    m.p
      .addScaledVector(_b1, Math.sin(now * 0.7 + m.ph) * 0.002 * rdt)
      .addScaledVector(_b2, Math.cos(now * 0.5 + m.ph) * 0.002 * rdt)
      .normalize();
    m.r += m.v * rdt * (m.g === 2 ? Math.sin(now + m.ph) : 1);
    const b =
      Math.sin((Math.PI * m.t) / m.life) *
      (m.g === 2 ? 0.55 + 0.45 * Math.sin(now * 2.3 + m.ph) : m.g ? 0.8 + 0.2 * Math.sin(now * 3 + m.ph) : 0.35);
    P[n * 3] = m.p.x * m.r;
    P[n * 3 + 1] = m.p.y * m.r;
    P[n * 3 + 2] = m.p.z * m.r;
    Cc[n * 3] = m.c[0] * b;
    Cc[n * 3 + 1] = m.c[1] * b;
    Cc[n * 3 + 2] = m.c[2] * b;
    n++;
  }
  reveries.motes = M5.filter(m => !m.dead);
  z5Mote.geometry.setDrawRange(0, n);
  z5Mote.geometry.attributes.position.needsUpdate = z5Mote.geometry.attributes.color.needsUpdate = true;
  if (gold && n > 30) Carnet.inscrire('gold');
  if (night && n > 20 && Planete.bruitDeForet(vc) > 0.05) Carnet.inscrire('wisp');
  /* la rafale arrache feuilles et pétales, le vent emporte les aigrettes de pissenlit */
  if (
    orages.gust > 0.45 &&
    contemplation.nearT &&
    contemplation.nearT.length &&
    ecosysteme.si !== 3 &&
    Math.random() < rdt * orages.gust * 14
  ) {
    const t = pick(contemplation.nearT);
    if (czGustAt(t.p) > 0.3) {
      const col =
        ecosysteme.si === 2
          ? pick(['#e8822e', '#e0b030', '#c8552a'])
          : ecosysteme.si === 0
            ? pick(['#ffc4dd', '#ffffff', '#ffb3d6'])
            : pick(['#5fb84a', '#7acc5a', '#4e9a3a']);
      czLeaf(Sphere.decaler(t.p, rnd(0, 0.012), rnd(0, TAU), new V3()), Planete.rayonDuSol(t.p) + rnd(0.4, 0.75), {
        fall: rnd(0.06, 0.12),
        size: ecosysteme.si === 0 ? 0.09 : 0.12,
        col,
        life: 11,
        wind: orages.vitesse(t.p, new V3()).normalize().multiplyScalar(rnd(0.02, 0.035))
      });
    }
  }
  if (ecosysteme.si <= 1 && !night && Math.random() < rdt * (0.6 + orages.s * 0.8)) {
    const f = pick(reveries.fl);
    if (f && f.sp === 1 && f.b > 0.5 && f.p.dot(vc) > Math.cos(0.3))
      czLeaf(f.p.clone(), Planete.rayonDuSol(f.p) + 0.12, {
        fall: -rnd(0.012, 0.03),
        size: 0.05,
        col: '#ffffff',
        life: 10,
        pol: 1,
        wind: orages.vitesse(f.p, new V3()).normalize().multiplyScalar(0.012)
      });
  }
  /* le ressac */
  if ((reveries.surfT -= rdt) <= 0) {
    reveries.surfT = rnd(5.5, 9) / (0.7 + orages.s * 0.3);
    const h = Planete.altitude(vc);
    if (h < 0.03 && h > -0.06 && contemplation.C && contemplation.C.sea !== false) Sons.bruit('surf', vc);
  }
  czGrade(nd, rdt);
}
function czLeaf(n, r, o) {
  const D = contemplation.drift;
  if (D.length < (SUR_TELEPHONE ? 140 : MAXDP))
    D.push(
      Object.assign({ n, r, t: 0, wind: Sphere.capAuHasard(n).multiplyScalar(rnd(0.004, 0.012)), ph: rnd(0, 9), spin: rnd(1.5, 4) }, o)
    );
}
/* --- les couleurs du ciel : heure dorée, heure bleue, nuit --- */
let grEl = null;
function czGrade(nd, rdt) {
  if (!grEl) {
    grEl = ['gold', 'blue', 'night', 'vig'].map(k => {
      const d = document.createElement('div');
      d.className = 'czGr';
      d.id = 'czGr_' + k;
      document.body.append(d);
      return d;
    });
  }
  const cz = enContemplation(),
    sm = (a, b, x) => {
      const t = clamp((x - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
  const g = cz ? sm(0.34, 0.1, nd) * sm(-0.06, 0.04, nd) : 0,
    b = cz ? sm(0.05, -0.05, nd) * sm(-0.32, -0.1, nd) : 0,
    n = cz ? sm(-0.12, -0.4, nd) : 0;
  [g * 0.5, b * 0.45, n * 0.4, cz ? 0.55 : 0].forEach((v, i) => {
    const e = grEl[i],
      o = +(e.dataset.o || 0),
      nv = o + (v - o) * Math.min(1, rdt * 2);
    e.dataset.o = nv;
    e.style.opacity = nv.toFixed(3);
  });
  if (g > 0.6) Carnet.inscrire('gold');
  if (b > 0.6) Carnet.inscrire('bluehour');
}
/* --- le brame : deux cerfs croisent leurs bois, à l'automne --- */
function z5Duel(dt) {
  const D = reveries.duel;
  if (!D) {
    if (ecosysteme.si !== 2 || (reveries.duelT -= dt) > 0) return;
    reveries.duelT = 8;
    const vc = contemplation.vc,
      deer = contemplation.walkers.filter(e => e.kind === 'deer' && !Horloge.faitNuit(e.p) && !(e.run > 0) && !e.z3),
      st = deer.filter(e => e.stag).sort((x, y) => y.p.dot(vc) - x.p.dot(vc));
    let a = st[0],
      b = st.find(e => e !== a && e.hc !== a.hc && e.p.dot(a.p) > Math.cos(0.4));
    if (!a) return;
    if (!b) {
      b = deer.find(e => e.hc === a.hc && e.id === 1);
      if (!b) return;
      b.stag = 1;
      b.young = 1;
    }
    let m = _v5.copy(a.p).add(b.p).normalize().clone();
    if (!Planete.convientAuxCerfs(m)) m = Sphere.autourDe(m, 0.05, Planete.convientAuxCerfs, 20);
    if (!m) return;
    const ang = rnd(0, TAU),
      s0 = Sphere.decaler(m, 0.03, ang, new V3()),
      s1 = Sphere.decaler(m, 0.03, ang + Math.PI, new V3());
    if (!Planete.convientAuxCerfs(s0) || !Planete.convientAuxCerfs(s1)) return;
    const N = { a, b, m, ang, sp: [s0, s1], st: 'go', t: 0, n: Math.floor(rnd(5, 9)), cl: 0, go: 0 };
    reveries.duel = N;
    a.duel = b.duel = N;
    a.z3 = { k: 'duel', D: N };
    b.z3 = { k: 'duel', D: N };
    a.lw = b.lw = 0;
    reveries.duelT = rnd(50, 90);
    contemplation.evenement('duel', m);
    Sons.bruit('roar', m);
    return;
  }
  D.t += dt;
  const end = () => {
    for (const e of [D.a, D.b]) {
      if (e.z3 && e.z3.D === D) e.z3 = null;
      e.duel = null;
      e.lw = 0;
      if (e.st === 'duel') e.st = 'walk';
      e.tg = null;
      if (e.young) e.youngT = 40;
    }
    reveries.duel = null;
  };
  if (Horloge.faitNuit(D.m) || !D.a.z3 || D.a.z3.D !== D || !D.b.z3 || D.b.z3.D !== D || D.t > 120) return end();
  if (D.st === 'go') {
    if (D.a.rdy && D.b.rdy) {
      D.st = 'face';
      D.t2 = 0;
    }
    return;
  }
  D.t2 += dt;
  if (D.st === 'face' && D.t2 > 2.5) {
    D.st = 'clash';
    D.t2 = 0;
    Carnet.remarquer('duel', D.m);
  }
  if (D.st === 'clash') {
    const ph = D.t2 * 3.2,
      pu = Math.max(0, Math.sin(ph));
    D.gap = 0.03 - 0.019 * Math.pow(pu, 1.6);
    if (pu > 0.97 && !D.hit) {
      D.hit = 1;
      D.cl++;
      Sons.bruit('clack', D.m);
      lancerGerbe(0, D.m, ['#c9b18a', '#a89070'], 4, 0.4, 0.6, 0.6, 0.04, 2);
    }
    if (pu < 0.5) D.hit = 0;
    if (D.cl >= D.n && pu < 0.1) {
      D.st = 'push';
      D.t2 = 0;
    }
  }
  if (D.st === 'push') {
    D.gap = 0.0115;
    D.sh = Math.sin(D.t2 * 1.7) * 0.006;
    if (D.t2 > 4) {
      D.st = 'end';
      D.t2 = 0;
      const lose = Math.random() < (D.b.young ? 0.8 : 0.5) ? D.b : D.a,
        win = lose === D.a ? D.b : D.a;
      end();
      lose.run = rnd(3, 4.5);
      lose.tg = z2Away(lose, win, 0.14);
      lose.st = 'walk';
      win.roarT = 3;
      Sons.bruit('roar', win.p);
      contemplation.evenement('duelEnd', win.p);
    }
  }
}

/* --- les agneaux jouent à chat --- */
function z5Lamb(s, dt) {
  let P = s.play;
  if (!P) {
    if (!enContemplation() || Math.random() > dt * 0.015) return false;
    const o = betes.flock.find(x => x !== s && x.lamb && !x.play && x.hd === s.hd && x.p.dot(s.p) > Math.cos(0.12));
    if (!o) return false;
    P = { t: rnd(10, 16), a: s, b: o, c: s.mom.p.clone(), ang: rnd(0, TAU), dir: Math.random() < 0.5 ? 1 : -1, sw: 0 };
    s.play = o.play = P;
    contemplation.evenement('lambplay', s.p);
    Carnet.remarquer('lambs', s.p);
    Sons.bruit('lamb', s.p);
  }
  const other = P.a === s ? P.b : P.a;
  if ((P.t -= dt * 0.5) <= 0 || Horloge.faitNuit(s.p) || !betes.flock.includes(other) || !other.lamb) {
    if (P.a.play === P) P.a.play = null;
    if (P.b.play === P) P.b.play = null;
    return false;
  }
  s.st = 'walk';
  P.sw += dt * 0.5;
  if (s === P.a) {
    P.ang += dt * P.dir * 1.6;
    Animal.marcherVers(s, Sphere.decaler(P.c, 0.035 + 0.01 * Math.sin(P.ang * 2), P.ang, _v5b), 0.022, dt, Planete.convientALaCourse);
    if (Math.random() < dt * 1.2) s.hop = 1.3;
  } else {
    Animal.marcherVers(s, P.a.p, 0.02, dt, Planete.convientALaCourse);
    if (P.sw > 2.5 && s.p.dot(P.a.p) > Math.cos(0.014)) {
      P.sw = 0;
      const a = P.a;
      P.a = P.b;
      P.b = a;
      P.dir *= -1;
      P.a.hop = P.b.hop = 1.3;
      Sons.bruit('lamb', s.p);
    }
  }
  return true;
}
/* --- l'ours, le miel et les abeilles en colère --- */

HAIKUS.push(
  ['guepierpart', 'Un ordre muet.\nL’arbre entier se vide\nd’un coup de couleurs'],
  ['guepierroute', 'Ils ont leur boussole\ndans un coin de la tête.\nPersonne ne parle'],
  ['guepiermer', 'À mi-chemin,\nla mer des deux côtés.\nOn change de premier'],
  ['guepierarrive', 'Ils se posent enfin.\nL’arbre n’a pas bougé,\nil les attendait'],
  ['guepierdort', 'Épaule contre épaule,\nune branche de bougies\nque la nuit éteint'],
  ['poussiere', 'Le désert se lève.\nIl a quelque chose à dire\nà la forêt'],
  ['poussierepluie', 'Sur la jungle tombe\nune pluie de sable d’or.\nElle ouvre la bouche'],
  ['poussierefleur', 'Cette fleur mauve\na mangé un grain de désert.\nVoilà son secret'],
  ['cocotombe', 'Toc. Une noix\nvient de quitter la maison\nsans se retourner'],
  ['cocovoyage', 'Une vague la prend.\nElle a mis dans sa valise\nun verre d’eau douce'],
  ['cocolarge', 'Au milieu de rien,\nelle dort. La mer connaît\ntrès bien le chemin'],
  ['cocopousse', 'D’une plage à l’autre,\nun arbre a fait un pas.\nIl a mis un an'],
  ['arbresaumon', 'L’ours a laissé l’arête.\nDans le bois de cet arbre\nnage un peu de mer'],
  ['filsdumonde', 'Vu d’assez loin,\non voit les fils. Tout tient\nà presque rien']
);
HAIKUS.push(
  ['muscercle', 'Les cornes dehors,\nles petits dedans, et la laine\nentre les deux'],
  ['musblizzard', 'La neige les efface.\nDessous, huit cœurs très lents\nattendent qu’elle parle moins'],
  ['musbelier', 'Deux petits fronts : toc.\nIls apprennent un métier\nqui s’appelle mur'],
  ['loupblanc', 'Il marche de côté\ncomme si le troupeau\nn’était pas le sujet'],
  ['louprenonce', 'Pas de porte ce soir.\nLes loups s’en vont, on dirait\nqu’ils n’avaient pas faim'],
  ['louphurleblanc', 'Un hurlement monte.\nL’aurore, qui passait par là,\nse penche un peu'],
  ['harfangprise', 'Un trait sans bruit.\nLa neige a une virgule\net un lemming de moins'],
  ['harfangrate', 'Le trou était là,\njuste à temps. Le harfang\nprend l’air occupé'],
  ['lemmingcourt', 'D’un trou à un trou\nle monde est très, très grand.\nIl court'],
  ['renardplonge', 'Il saute, il pique :\non ne voit plus de lui\nque la bonne humeur'],
  ['renardsuit', 'Dans les pas du loup\nun autre, plus petit, marche.\nIl aime les restes'],
  ['manteaublanc', 'L’hiver a sonné.\nLe renard et le lagopède\nont changé de draps'],
  ['degel', 'Sous la neige, rouge,\nla toundra attendait\navec son tapis'],
  ['lagofige', 'Surtout ne bougez pas.\nLe caillou, là, c’est lui.\nL’autre aussi'],
  ['rennefile', 'Clic, clic, dans le blanc :\nla cheville du premier\nparle au dernier'],
  ['renneclic', 'Ils cousent la plaine\nd’un long point de sabots,\nbord à bord'],
  ['rennecreuse', 'Il gratte. Dessous,\nle lichen a gardé\nle goût de l’été'],
  ['sterneete', 'Le soleil refuse\nd’aller se coucher. La sterne\ntrouve ça normal'],
  ['sternetour', 'D’un pôle à l’autre,\nelle passe sa vie\nà fuir la nuit']
);
HAIKUS.push(
  ['lanternemonte', 'Au coucher du jour,\nles étoiles d’en bas\nmontent dîner'],
  ['lanternedescend', 'L’aube les renvoie.\nLa ville au fond de l’eau\nrallume ses fenêtres'],
  ['baudroielampe', 'Une petite lampe\ndans le noir absolu.\nNe pas sonner'],
  ['baudroiehappe', 'La lumière était\nau bout de quelque chose.\nC’est souvent le cas'],
  ['cachalotsouffle', 'Un souffle de travers :\nil met une heure d’air\ndans ses poches'],
  ['cachalotsonde', 'La queue dit au revoir.\nEn bas, il écoute le noir\njusqu’à le voir'],
  ['calmarencre', 'Un nuage a pris\nla forme du calmar.\nLe calmar, lui, non'],
  ['cachalotdort', 'Debout dans le bleu,\nune cathédrale dort\nun quart d’heure'],
  ['dumbovole', 'Il vole tout en bas\navec ses deux oreilles.\nPersonne pour rire'],
  ['requinbaleine', 'Le plus grand poisson\nest venu pour les miettes.\nIl a bonne mémoire'],
  ['requinbaleinemange', 'La bouche grande ouverte\nsur la neige du corail,\nil remercie'],
  ['baleinetombe', 'Elle s’est endormie.\nLa mer la dépose, lente,\ncomme on borde un lit'],
  ['baleinepose', 'Un peu de poussière.\nPuis tout le fond du monde\narrive à pied'],
  ['baleinefestin', 'Il ne reste rien\nqu’on ait gâché. La table\ndurera des mois'],
  ['baleineos', 'Des plumes rouges\npoussent sur les côtes blanches.\nL’os n’a pas fini'],
  ['baleinejardin', 'Cent ans de voyage,\net voilà qu’elle devient\nun endroit']
);
HAIKUS.push(
  ['geysergronde', 'Sous la pierre blanche\nquelqu’un s’éclaircit la gorge.\nTout le monde recule'],
  ['geyser', 'Longtemps retenue,\nl’eau dit tout en une fois,\npuis se tait encore'],
  ['geyser', 'Une colonne blanche.\nElle tient debout le temps\nqu’on lève la tête'],
  ['bainmacaque', 'Les yeux fermés, l’eau\njusqu’au menton. L’hiver peut\nbien faire ce qu’il veut'],
  ['bainmacaque', 'Il entre d’un doigt,\npuis d’un pied, puis tout entier.\nIl ne sortira plus'],
  ['neigemacaque', 'Un bonnet de neige\nsur la tête, un lac brûlant\nautour des épaules'],
  ['icebergnait', 'Un craquement long.\nLa banquise a mis au monde\nune île qui bouge'],
  ['icebergfond', 'Plus qu’un glaçon clair.\nLa neige d’il y a mille ans\nretourne à la mer'],
  ['desertfleurit', 'Il n’attendait rien,\ndisait-on. Il attendait\nune seule pluie'],
  ['desertfleurit', 'Hier : du sable.\nCe matin, tout le désert\na changé d’avis'],
  ['virevoltant', 'Il n’a plus de racine\net va semer ses enfants\noù le vent s’arrête'],
  ['petales', 'Le cerisier neige.\nDessous, personne ne parle\net tout le monde reste'],
  ['cerisierfleurit', 'Une semaine rose.\nL’arbre a mis toute l’année\nà la préparer'],
  ['sauleeau', 'Le saule se penche\net donne au ruisseau ses feuilles\ncomme on poste une lettre'],
  ['feuillesor', 'Les bouleaux dépensent\nen trois jours de vent tout l’or\ngagné cet été'],
  ['champvent', 'On ne voit pas le vent.\nOn voit le blé se coucher\net se relever']
);
HAIKUS.push(
  ['lavandeabeille', 'Une abeille par fleur.\nLa lavande ne penche\nque de politesse'],
  ['merlecerise', 'La plus rouge était\ntout en haut. Le merle aussi\nétait tout en haut'],
  ['noyau', 'Il crache un noyau.\nDans vingt ans, quelqu’un dira :\nquel bel endroit pour un arbre'],
  ['jeunecerisier', 'Personne ne l’a\nplanté. Il a déjà sa part\nde printemps, pourtant'],
  ['merlechante', 'Le soir hésite.\nLe merle, du haut des fleurs,\nle laisse finir'],
  ['bacdeglace', 'Le bac de glace part.\nPas d’horaire, pas de billet :\non monte, et on voit'],
  ['terminus', 'L’iceberg rétrécit.\nL’un après l’autre, poliment,\nils rendent leur place'],
  ['phoqueglace', 'Il a pris toute\nla banquette. Le glaçon\nn’a rien dit non plus'],
  ['remiznid', 'Du duvet, un fil,\ndu duvet. Le saule porte\nun gant pour l’été'],
  ['remizpetits', 'La bourse a parlé.\nTrois becs jaunes dépassent\net comptent les mouches'],
  ['remizenvol', 'Trois fois le nid tremble.\nTrois fois il pèse un peu moins.\nIl se balance, vide'],
  ['sourisepi', 'Six grammes de souris\nen haut d’un épi de blé :\nelle voit la mer'],
  ['sourisplonge', 'Une ombre s’arrête.\nToutes les souris du champ\nse souviennent du sol'],
  ['crecerelle', 'Immobile au vent,\nelle épingle le ciel\njuste au-dessus du blé'],
  ['crecerellerate', 'Rien dans la serre\nque trois brins de paille. Elle\nremonte y penser'],
  ['belledamenait', 'Le désert a fleuri.\nAlors il a inventé\nquelqu’un pour le voir'],
  ['belledameroute', 'Un demi-gramme d’ailes\net toute la planète à\ntraverser. Elles partent'],
  ['belledamelavande', 'Elles n’y sont jamais\nvenues. Elles ont pourtant\nreconnu l’odeur']
);
HAIKUS.push(
  ['orasec', 'Un éclair sans pluie.\nLa lande retient son souffle,\npuis une fumée'],
  ['feulande', 'Le vent tourne une page.\nLe feu la lit à voix haute\net passe à la suivante'],
  ['milanfeu', 'Il chasse au bord des flammes.\nLa fumée lui sert de haie,\nla peur, de rabatteur'],
  ['perdrixvole', 'Un bruit de moteur :\ntoute la bruyère d’un coup\navait des ailes'],
  ['pluiefeu', 'La pluie n’a rien dit.\nElle a posé la main\nsur chaque braise'],
  ['pommepin', 'Fermée depuis sept ans,\nla pomme de pin attendait\nqu’on lui parle fort'],
  ['picnoir', 'Costume de suie,\nil frappe aux troncs calcinés :\nquelqu’un lui répond'],
  ['pousse', 'Dans le noir complet\nun fil vert, pas plus haut\nqu’un point d’exclamation'],
  ['morille', 'Le printemps d’après\nla cendre a des chapeaux\nque personne n’a semés'],
  ['epilobe', 'Où c’était tout noir,\ntant de rose qu’on se demande\nqui a demandé pardon'],
  ['perdreaux', 'Six noix qui courent\nderrière leur mère. Le feu ?\nElles n’étaient pas nées'],
  ['troncmort', 'Le vieux tronc se couche.\nIl gênait un peu la lumière\net il le savait'],
  ['foretneuve', 'La même forêt.\nPas un seul des mêmes arbres.\nLe vent n’a rien vu']
);
HAIKUS.push(
  ['mareehaute', 'La mer est montée\njusqu’au bord de la phrase.\nElle va la relire'],
  ['mareebasse', 'La mer est sortie.\nElle a laissé sa lumière\nallumée partout'],
  ['anemoneouvre', 'Un rocher, une goutte.\nL’eau revient, et la goutte\nouvre la main'],
  ['coquilleneuve', 'Une maison vide\ncherche quelqu’un. La marée\npose l’annonce'],
  ['filecoquilles', 'Du plus petit au\nplus grand, sans se bousculer :\non essaie des manteaux'],
  ['chainecoquilles', 'Cinq déménagements\nen quatre secondes. Il reste\nun tout petit logis'],
  ['huitrierdort', 'Tous sur une patte.\nLa mer a pris leur table.\nIls attendent, polis'],
  ['huitrierouvre', 'Un bec, un couteau :\nla moule avait pourtant dit\nqu’elle n’était pas là'],
  ['gravelotfeint', 'Elle traîne une aile\ncassée, dit-elle. Venez voir.\nPlus loin. Encore'],
  ['gravelotgueri', 'Assez loin du nid\nl’aile cassée guérit d’un coup.\nIl n’y a rien à dire'],
  ['graveletpoussin', 'Un caillou se lève,\nun autre, un autre. La plage\na trois heures de vie'],
  ['macareuxretour', 'Tout l’hiver sur l’eau.\nUn matin ils sont mille à\nse rappeler la porte'],
  ['macareuxpoisson', 'Six poissons rangés\ntête-bêche, et il trouve encore\nmoyen d’être fier'],
  ['macareuxbec', 'Clac, clac, clac. C’est peu.\nC’est tout ce qu’on a trouvé\npour dire : te voilà'],
  ['petitmacareux', 'Personne ne l’appelle.\nIl saute vers la plus grande\ndes deux lunes'],
  ['goelandvole', 'Lui aussi pêche :\ndans l’air, dans le bec des autres.\nIl ne mouille rien']
);
HAIKUS.push(
  ['amitie', 'Ils n’ont rien à se dire.\nC’est pour ça qu’on les trouve\ntoujours côte à côte'],
  ['amitie', 'Deux ombres au sol.\nLe soir les allonge et\nn’en fait plus qu’une']
);
HAIKUS.push(
  ['merbout', 'La mer frissonne\nà un endroit précis. Les poissons\nsont déjà partis'],
  ['ilenait', 'Avant, il n’y avait\nrien. Le rien s’est soulevé\net s’est mis à fumer'],
  ['terreneuve', 'Terre toute neuve.\nLe vent en fait le tour\net ne reconnaît rien'],
  ['coulee', 'La montagne écrit\nen rouge, très lentement,\nun mot vers la mer'],
  ['lavemer', 'Le feu touche l’eau.\nAucun des deux ne cède. Il\nnaît une plage noire'],
  ['fougere', 'Une spore perdue\ntrouve une fissure tiède\net dit : ce sera là'],
  ['radeau', 'Un orage lointain,\ntrois branches, quelques iguanes.\nIls n’ont rien choisi'],
  ['ohia', 'Sur la lave encore\nchaude, un arbre a posé là\ndes pompons rouges'],
  ['fregates', 'Voir la mer toujours\net ne jamais s’y poser :\nil fallait une île'],
  ['ballonrouge', 'Il gonfle, il gonfle.\nTout ce qu’il n’ose pas dire\nest devenu rond'],
  ['iguanenage', 'Un petit dragon\ndescend brouter sous la vague\net remonte, froid'],
  ['iguanesel', 'Atchoum. La mer\nqu’il avait bue par erreur\nretourne à la mer'],
  ['iguanetas', 'La nuit, tous en tas :\nun seul grand iguane avec\nbeaucoup de rêves'],
  ['tortue', 'Elle est arrivée.\nNul ne sait quand elle est partie.\nElle non plus'],
  ['ileforet', 'Personne ne dirait\nque sous ces arbres il y a\nun feu qui patiente']
);
HAIKUS.push(
  ['lisiere', 'Ni prés ni forêt :\nun endroit qui n’a pas\nencore choisi'],
  ['lisiere', 'La forêt s’arrête.\nUn petit arbre n’a pas\nentendu. Il avance'],
  ['grainelisiere', 'Mangée ici, tombée\nlà-bas : la frontière bouge\nd’un ventre d’oiseau'],
  ['fauvettelisiere', 'Elle chante au bord.\nDes deux côtés on croit\nqu’elle est d’ici']
);
HAIKUS.push(
  ['granddepart', 'Personne n’a dit\non y va. Pourtant voilà\ntout le monde en route'],
  ['abreuvoir', 'Vingt langues dans l’eau.\nLe ciel tremble un peu, puis\nil se remet droit'],
  ['croisement', 'Deux troupeaux se croisent.\nChacun croit que c’est l’autre\nqui se promène'],
  ['treve', 'Autour de l’eau, rien\nà se dire : la soif\nparle pour tous'],
  ['hautbas', 'Le zèbre le haut,\nle gnou le bas : l’herbe est\nun repas à deux']
);
HAIKUS.push(
  ['brumevallee', 'La vallée s’est\nremplie sans bruit. On dirait\nqu’elle se souvient'],
  ['merdenuages', 'Vu d’en haut, le monde\nn’a gardé que ses îles.\nLe reste est du lait'],
  ['nuagechapeau', 'Le vent passe, passe.\nSur la montagne, un nuage\na gardé sa place'],
  ['foehn', 'Il a tout donné\nlà-haut. Il redescend\ntiède, les mains vides'],
  ['choucasjeu', 'Tomber exprès, puis\nse rattraper au vent :\nles choucas s’amusent']
);
HAIKUS.push(
  ['loutrepierre', 'Toc, toc sur le ventre.\nLa mer entière à table\net l’assiette flotte'],
  ['radeauloutre', 'Dormir sur les vagues\nla patte dans une patte —\nle courant attend'],
  ['loutrecache', 'L’ombre d’une orque.\nCinq têtes de moins sur l’eau.\nLes algues savent tout'],
  ['oursinfront', 'Lente armée d’épines :\nla forêt, pied après pied,\nse couche sans bruit'],
  ['foretrevient', 'Là où il n’y avait\nque la pierre et des piquants,\nune feuille monte'],
  ['hippodanse', 'Bonjour, disent-ils\nen tournant l’un autour\nde l’autre, longtemps'],
  ['gorettedepart', 'Le soir, en file,\nquitter la maison de pierre\npour la prairie noire'],
  ['goretteretour', 'Même chemin d’eau,\nmême ordre, même lumière :\nrentrer au matin']
);
HAIKUS.push(
  ['mousseverte', 'Un mois sans une goutte.\nIl pleut dix minutes, et\ntout redevient vert'],
  ['oursdeau', 'Sec comme un grain\nde poussière, il attendait\njuste cette pluie'],
  ['champinuit', 'La nuit a poussé\nun chapeau hors de terre.\nBonjour, dit la mousse'],
  ['gouttetombe', 'Au bout de la feuille\nle monde entier, à l’envers —\npuis plus rien : ploc'],
  ['vessepouf', 'Une goutte tombe.\nLe champignon soupire\nmille autres lui-même'],
  ['cloporteboule', 'Un pas trop près :\nil ferme la porte, et\nla porte, c’est lui'],
  ['sautegerbe', 'On marche dans l’herbe,\net l’herbe saute devant\nnous, de proche en proche'],
  ['mantefrappe', 'Elle priait, dit-on.\nL’herbe ne bougeait pas. Puis\nl’herbe a bougé'],
  ['manterate', 'Trop tard d’un cheveu :\nla sauterelle est loin déjà.\nLa mante se recoiffe'],
  ['boitbrume', 'Tête en bas, il tend\nson dos noir à la brume\net boit le matin']
);
HAIKUS.push(
  ['grandprintemps', 'Il a plu tout l’hiver —\nla prairie rend\nchaque goutte en fleur'],
  ['grandprintemps', 'La pluie de l’an passé fleurit ce matin.'],
  ['glandee', 'Tous les chênes\nle même automne —\nqui a donné le signal ?'],
  ['glandee', 'Il tombe tant de glands qu’on en oubliera. C’est le plan.'],
  ['lkpeur', 'Le loup dort.\nAutour de lui, sans le savoir,\nune forêt commence'],
  ['lkpeur', 'La peur du cerf est l’ombre où pousse l’arbre.'],
  ['loupseul', 'Une silhouette\nau bord de la clairière —\nla meute se tait, puis bouge la queue'],
  ['browse', 'Trois bouchées. C’était un chêne de trois cents ans, un peu plus tard.']
);
HAIKUS.push(
  ['doyen', 'Trois cents hivers —\nil ne s’est jamais assis,\njamais plaint du vent'],
  ['doyen', 'Un vieil arbre ne fait rien. Tout le monde vient.']
);
HAIKUS.push(
  ['choeuraube', 'Un oiseau, puis deux,\npuis la forêt tout entière —\nle jour n’a plus le choix'],
  ['choeuraube', 'Le rougequeue commence dans le noir. Le pinson attend de voir clair.']
);
HAIKUS.push(
  ['vtfilm', 'Une vie entière :\nun buisson, une rivière,\ntrois ou quatre amis'],
  ['vtfleurs', 'Personne n’a semé\nces fleurs. Quelqu’un a dormi là,\net l’herbe s’en souvient'],
  ['vtpetit', 'Il ouvre les yeux.\nTout ce qu’il voit est nouveau.\nVous aussi, un peu']
);
HAIKUS.push(
  ['utterrier', 'Sous l’herbe, une chambre.\nQuatre cœurs y battent si vite\nqu’ils font un ruisseau'],
  ['utfourmi', 'Mille pas dans le noir.\nPersonne ne donne d’ordre,\net le grenier se remplit'],
  ['utracine', 'L’arbre a deux forêts :\ncelle où le vent se promène,\ncelle qui boit la nuit'],
  ['utterre', 'Ce n’est pas du sol.\nC’est une foule très lente\nqui fabrique le printemps'],
  ['uthiver', 'Tout est arrêté.\nDessous, la terre garde au chaud\nla liste des fleurs'],
  ['utmycel', 'Un fil blanc, un autre :\nle vieux hêtre envoie du sucre\nau petit, dans l’ombre'],
  ['utcigale', 'Des années de nuit\npour un seul été de bruit.\nElle ne regrette rien']
);
HAIKUS.push(
  ['eclipse', 'À midi, la nuit.\nLes oiseaux se sont trompés.\nNous aussi, un peu'],
  ['eclipse', 'La lune, si petite,\na posé un doigt sur le soleil :\nchut'],
  ['vapeurmer', 'La mer se lève.\nOn ne voit qu’un peu de blanc\nqui apprend à flotter'],
  ['cst_orion', 'Trois étoiles en ligne :\nle chasseur serre sa ceinture.\nIl fait froid là-haut'],
  ['cst_cygne', 'Un cygne très grand\ndescend la rivière de lait\nsans faire une ride'],
  ['cst_ourse', 'Sept points dans le noir.\nQuelqu’un, un jour, y a vu\nune ourse, et l’a dit'],
  ['cst_cassiopee', 'Elle écrit un W\npuis, six mois plus tard, un M.\nLe ciel se relit']
);
HAIKUS.push(
  ['rdfleur', 'Un an de patience\npour une seule nuit blanche.\nElle ne l’a dit à personne'],
  ['rdgeant', 'Quelque chose d’immense\nrespire, et la mer autour\nse fait toute petite'],
  ['rdpluie', 'Il pleut des étoiles.\nPersonne n’a de parapluie\nassez beau pour ça'],
  ['rdpapillons', 'L’arbre avait des feuilles.\nUn souffle, et il s’aperçoit\nqu’il avait des ailes']
);
HAIKUS.push(
  ['carcurieux', 'Un pas, puis un autre.\nLe museau tendu demande :\net toi, qui es-tu'],
  ['caramis', 'Côte à côte, l’herbe\na le même goût qu’hier.\nC’est tout ce qu’il faut'],
  ['carjoue', 'Personne ne court\naprès lui. Il court quand même,\npour voir le vent rire'],
  ['carcoin', 'Toujours ce vieil arbre.\nL’herbe y garde la forme\nde quelqu’un qui dort'],
  ['carseul', 'Un peu à l’écart,\nil écoute le troupeau\ncomme on lit un livre']
);
HAIKUS.push(
  ['ltbasse', 'La mer est partie\nsans éteindre la lumière.\nOn visite tout'],
  ['ltvives', 'La lune tire fort.\nAu bout de la plage, un sol\nque nul n’avait vu'],
  ['ltcrabe', 'Il va de côté\navec une telle allure\nqu’on doute de soi'],
  ['ltbecasseau', 'La vague s’avance,\nils courent ; elle se retire,\nils courent encore'],
  ['ltetoile', 'Une étoile est là,\ndans un reste de marée.\nElle a cinq chemins'],
  ['ltcourlis', 'Un bec, une courbe,\net sous le sable, soudain,\nquelqu’un est surpris'],
  ['ltenvol', 'Quatorze oiseaux gris :\nun seul virage, et les voilà\nblancs comme l’écume']
);
HAIKUS.push(
  ['foterre', 'Un grand arbre tombe.\nPour la première fois, là,\nle soleil s’assoit'],
  ['foepilobe', 'Du rose partout\noù hier tout s’est cassé.\nLa terre a des mots'],
  ['foronce', 'La ronce est sévère.\nMais regarde qui grandit\nderrière son dos'],
  ['fobouleau', 'Blancs, vite, légers,\nils tiennent la place au chaud\npour d’autres qu’eux-mêmes'],
  ['foombre', 'Sous les troncs trop clairs,\nun petit chêne calcule.\nIl a tout son temps'],
  ['fochene', 'Le dernier bouleau\nse couche dans les fougères.\nPersonne ne pleure'],
  ['fofermee', 'Il n’y a plus de\nclairière. Il y a une souche\nqui sait où elle est'],
  ['fosouche', 'Compte mes anneaux :\nj’ai vu l’herbe devenir\nplus haute que moi'],
  ['forecommence', 'Tout est à refaire.\nLa graine qui dormait là\nn’attendait que ça'],
  ['forouge', 'Le plus haut perchoir\nchange avec les années. Lui,\ngarde sa chanson']
);
HAIKUS.push(
  ['ccnuit', 'La nuit bat des mains :\nun grillon, puis tous les autres.\nLa lune dirige'],
  ['ccmer', 'La mer tient la basse\ndepuis bien avant les airs.\nElle connaît tout'],
  ['ccreponse', 'L’un pose un motif,\nl’autre, là-bas, le corrige.\nIls tombent d’accord'],
  ['cctempo', 'Écoute les pas :\nle pré entier marche en rythme\nsans l’avoir voulu'],
  ['ccsolo', 'Tu le regardes,\net voilà que la musique\nlui laisse la place']
);
HAIKUS.push(
  ['toumuseau', 'Deux souffles se touchent.\nTout est dit avant même\nque l’herbe ait bougé'],
  ['toubeche', 'Gratte-moi le dos,\nje m’occupe du tien. Le vent\nn’a plus rien à faire'],
  ['toufrotte', 'Un vieil arbre, un dos.\nL’écorce sait exactement\noù cela démange']
);
HAIKUS.push(
  ['cxreve', 'Il regarde loin,\nsi loin que le vent hésite\nà le déranger'],
  ['cxjoue', 'Un tour, puis un autre.\nPersonne n’a rien gagné.\nOn recommence donc'],
  ['cxblotti', 'Deux dos dans le froid\nfont une seule colline.\nLa neige l’évite']
);
HAIKUS.push(
  ['ptessai', 'Il baisse la tête\nquand sa mère la relève.\nPresque. Encore une fois'],
  ['ptchute', 'Quatre pattes neuves,\ntoutes parties en même temps\ndans quatre directions'],
  ['ptsait', 'Hier il copiait.\nCe matin, deux têtes ensemble\nse penchent dans l’herbe']
);
HAIKUS.push(
  ['vgvieux', 'Il connaît la pente.\nIl la prend plus lentement\npour mieux s’en souvenir'],
  ['vgattend', 'Le troupeau s’en va.\nUn seul s’est retourné,\net c’était assez'],
  ['vgpasse', 'Nez contre nez, puis\nil fait un pas de côté.\nLe chemin est tien']
);
HAIKUS.push(
  ['rideborde', 'Il a plu là-haut.\nLa rivière, ce matin,\nse promène au pré'],
  ['rilimon', 'En partant, l’eau laisse\nun peu de la montagne\naux pieds de chaque herbe'],
  ['ribras', 'Le courant est loin.\nIl reste un virage d’eau\nqui ne sait plus où aller'],
  ['rigravier', 'L’eau s’est retirée.\nMille cailloux au soleil\nsèchent leur silence'],
  ['riguign', 'Oui, dit-il, oui, oui.\nLa queue approuve sans fin\ntout ce que dit l’eau']
);
HAIKUS.push(
  ['sotapis', 'L’arbre a tout posé.\nIl dort debout sur son lit\nqu’il mangera demain'],
  ['soprintemps', 'Une feuille d’hier\nest remontée dans la nuit.\nElle est verte, ce matin'],
  ['socepes', 'Rien. Puis la pluie. Puis\nquelqu’un a mis la table\nsous le grand chêne'],
  ['sofouille', 'Il lance les feuilles\npar-dessus son épaule.\nDessous, le déjeuner'],
  ['sosala', 'Une petite nuit\ntachée de jaune traverse\nla grande nuit d’eau']
);
HAIKUS.push(
  ['nucirrus', 'Quelqu’un, là-haut,\na peigné le ciel ce matin\net laissé les cheveux'],
  ['numoutons', 'Mille petits dos.\nCelui qui garde ce troupeau\nne siffle jamais'],
  ['nutour', 'Il monte, il monte.\nMidi n’avait pourtant mis\nqu’un peu de coton'],
  ['nueclair', 'Au loin, la lumière\ncherche ses mots, puis renonce.\nLa nuit fait pareil'],
  ['nulentille', 'Le vent de là-haut\na rangé sa vaisselle\nsur la montagne'],
  ['nuapres', 'Chaque feuille tient\nsa goutte à bout de bras.\nPersonne ne bouge']
);
HAIKUS.push(
  ['neprofonde', 'Le monde a baissé\nla voix. Même la rivière\nmarche sur la pointe'],
  ['nefonte', 'Côté du soleil,\nl’herbe a déjà gagné.\nÀ l’ombre, on négocie'],
  ['nepaquet', 'La branche a porté\ntoute la nuit ce silence.\nPof. Elle respire'],
  ['negite', 'Un ovale vert\ndans le blanc : quelqu’un avait\ngardé la place'],
  ['neboule', 'Partie de presque rien,\nelle arrive énorme en bas\net ne sait plus pourquoi'],
  ['nevague', 'Les derniers s’envolent,\nse posent devant. Personne\nn’est jamais dernier'],
  ['neflocons', 'La neige remonte !\nNon. Des oiseaux. La neige\nn’a pas tant de voix']
);
HAIKUS.push(
  ['isdanse', 'Un pied. L’autre pied.\nBleus. Elle regarde ailleurs.\nUn pied. L’autre pied'],
  ['isplongeon', 'Il a replié\nle ciel entier dans son dos\net il est tombé'],
  ['isaboie', 'La place au soleil !\nIl y en a pour tout le monde.\nJustement : la place'],
  ['isnage', 'Sur terre, un gros sac.\nDans l’eau, quelqu’un a ouvert\nle sac : une danse'],
  ['issalut', 'Assis, bras ouverts,\nles yeux mi-clos. Le soleil\nleur doit bien cela'],
  ['isfile', 'Les queues d’abord passent\nau-dessus des herbes hautes.\nLes bêtes suivent'],
  ['isvisite', 'Il a traversé\ntoute la mer pour venir\nregarder ailleurs'],
  ['isarchipel', 'Trois îles. Entre elles,\nla mer fait les commissions\net garde les secrets']
);
HAIKUS.push(
  ['prkelp', 'Racines au noir,\nla tête dans la lumière.\nEntre les deux : lent'],
  ['prnef', 'Une nef sans murs.\nLa lumière y descend seule\net n’y touche à rien'],
  ['prgrotte', 'Le rocher bâille.\nAu fond de sa bouche ouverte,\ncent petites vitres'],
  ['prvoiles', 'Elle a déplié\ntous ses éventails d’un coup.\nOn recule, bien sûr'],
  ['prverre', 'Transparents, ils ont\npeur ensemble. La grotte\ns’éclaire et s’éteint'],
  ['prtunnel', 'Entrés par ici,\nsortis par là-bas. La pierre\nn’a rien demandé'],
  ['prroute', 'Aucun panneau. L’eau\nconnaît la route, et le banc\nconnaît l’eau par cœur']
);
HAIKUS.push(
  ['pmdepart', 'On ne touche à rien.\nLe monde te prend la main\net te montre tout'],
  ['pmarrive', 'On n’allait nulle part.\nC’est exactement ici\nqu’on voulait venir'],
  ['pmronde', 'Tourner autour, lent,\ncomme on lit deux fois la même\npage, pour rester'],
  ['pmenvol', 'De là-haut, tout tient\ndans une paume. Reste un peu\navant de redescendre']
);
HAIKUS.push(
  ['hidebut', 'On choisit quelqu’un.\nOn marche un peu derrière,\nle jour fait le reste'],
  ['hifin', 'Une journée tient\ndans quelques phrases. Le reste\nest resté dans l’herbe']
);
HAIKUS.push(
  ['amtortues', 'Sorties du sable,\nelles n’ont jamais vu la mer.\nElles y courent'],
  ['amalamer', 'La dernière vague\na pris la dernière tortue.\nLa plage respire'],
  ['amephemeres', 'Un seul soir. Aucune\nne demande l’heure. Toutes\ndemandent à danser'],
  ['amneige', 'Il neige en été :\nle bal est fini, les ailes\nse posent sur l’eau'],
  ['amgrues', 'D’abord les voix. Puis\nle ciel s’écrit une lettre\net l’emporte au sud'],
  ['amsoleils', 'Trois soleils ce soir.\nCelui du milieu fait semblant\nd’avoir l’habitude'],
  ['amrousse', 'La lune est venue\nsi près qu’on a baissé la voix.\nElle écoute, rousse']
);
HAIKUS.push(
  ['dspremier', 'D’abord le museau,\npuis l’encre a couru plus vite\nque l’animal'],
  ['dscarnet', 'Le carnet s’épaissit.\nEntre deux pages, un peu\nd’herbe et de lumière'],
  ['dstrait', 'Dessiner, c’est dire\nà quelqu’un : je t’ai bien vu.\nNe bouge pas. Merci']
);
HAIKUS.push(
  ['phcadre', 'Quatre bords autour\nd’un morceau de monde. Dehors,\nle reste sourit'],
  ['phcarte', 'Carte sans adresse :\nje pense à toi. Il fait beau.\nLes moutons vont bien']
);
HAIKUS.push(['revision', 'Relire le monde,\nremettre une plume droite.\nPersonne n’a vu']);
HAIKUS.push(['leger', 'Porter moins de choses,\net voir le même paysage\navec plus de souffle']);
HAIKUS.push(['repos', 'Rien à toucher.\nLa planète tourne seule,\nla main reste ouverte']);
HAIKUS.push(['pouce', 'Un seul pouce suffit\npour faire tourner le monde.\nL’autre main tient la tasse']);
HAIKUS.push(
  ['averseStart', 'Un nuage s’arrête\net vide ses poches.\nLe pré boit'],
  ['giboulee', 'Soleil, grêle, soleil :\nle ciel de mars\nn’arrive pas à choisir'],
  ['delugeStart', 'La pluie tombe droit,\nsi serrée qu’on dirait\nun mur qui chante'],
  ['bruineStart', 'Une pluie si fine\nqu’on ne sait plus\nsi elle tombe'],
  ['neigeStart', 'Gros flocons sans vent.\nChacun choisit sa place\net s’y pose'],
  ['trombeStart', 'Un doigt de nuage\ndescend toucher la mer,\npuis se retire']
);
HAIKUS.push(
  ['oreille', 'Une oreille dort,\nl’autre fait le tour\nde tous les bruits'],
  ['flancs', 'Il ne court plus.\nSeuls ses flancs\ncourent encore'],
  ['mouchette', 'Une mouche se pose.\nToute la peau\ndit non']
);
HAIKUS.push(
  ['demarche', 'Avant de le voir,\non sait que c’est l’ours :\nla colline balance'],
  ['elan', 'Le cerf s’arrête net.\nLa forêt aussi,\npar politesse']
);
HAIKUS.push(
  ['ebroue', 'Il se secoue :\nla nuit tombe de son dos\nen gouttes de rosée'],
  ['hume', 'Le nez levé,\nil lit dans le vent\nla page d’hier'],
  ['toilette', 'Une patte, une joue.\nLe monde peut attendre\nque ce soit propre'],
  ['ventre', 'L’ours s’est assis.\nIl se gratte le ventre\ncomme un dimanche'],
  ['rumine', 'Le même brin d’herbe\ndeux fois, trois fois.\nRien ne presse']
);
HAIKUS.push(
  ['luttejeu', 'On se mord pour rire,\non se renverse.\nPersonne ne gagne'],
  ['luttejeu', 'Les coudes au sol,\nla queue en l’air :\nc’est une question'],
  ['departregard', 'Il s’est retourné.\nElle n’avait pas bougé.\nPuis la colline'],
  ['departloin', 'Une place vide\ncontre son flanc, ce soir.\nL’herbe se redresse']
);
HAIKUS.push(
  ['lzdefi', 'Deux rivaux, immobiles.\nLe vent passe entre eux\net ne choisit pas'],
  ['lzdefi', 'Il a baissé la tête.\nL’autre regarde ailleurs,\npar politesse'],
  ['lzretrouve', 'Museau contre museau :\ntout ce que la journée\nn’avait pas dit'],
  ['lzdort', 'Deux souffles, un seul creux\ndans l’herbe']
);
HAIKUS.push(
  ['mnvote', 'Où va-t-on ?\nChacun regarde son chemin.\nPuis un seul chemin'],
  ['mncompte', 'Elle s’est retournée :\nun, deux, trois, et le petit.\nOn peut repartir'],
  ['mnreleve', 'Rien n’a été dit.\nCe matin, une autre\nmarche devant'],
  ['mnreleve', 'Celle qui menait\nmarche au milieu maintenant,\net regarde l’herbe']
);
HAIKUS.push(
  ['lmmefie', 'L’herbe est plus haute ici.\nPersonne ne demande\npourquoi'],
  ['lmmefie', 'Un détour ancien :\nmême les plus jeunes le font\nsans savoir la fin'],
  ['lmarbre', 'La pluie, le même arbre,\nla même place contre l’écorce.\nLa terre a pris la forme'],
  ['lmarbre', 'Un creux sous le chêne :\ncent averses\ny ont dormi']
);
HAIKUS.push(
  ['lgsol', 'Un cri dans le pré.\nChacun l’a dans sa langue\net c’est le même mot'],
  ['lgsol', 'Le cerf ne parle pas geai.\nIl sait pourtant\nce que le geai a dit'],
  ['lgciel', 'Un seul son, très haut :\ntous les yeux\nquittent l’herbe'],
  ['lgmenteur', 'Le geai a crié.\nPersonne ne lève la tête.\nIl a l’air vexé'],
  ['lgreponse', 'De l’autre bout du monde\nquelqu’un a répondu.\nLa nuit est moins grande']
);
HAIKUS.push(
  ['lnfamille', 'La même tache claire\nque sa mère, que la mère\nde sa mère'],
  ['lnfamille', 'Trois noms, un seul pas :\nla colline les connaît\ndepuis longtemps']
);
HAIKUS.push(
  ['clmousson', 'Six mois sans un mot.\nLa plaine lève la tête :\npremière goutte'],
  ['clmousson', 'L’odeur vient d’abord,\npuis le bruit, puis toute l’eau\nqu’on avait rêvée'],
  ['clsec', 'L’éclair a parlé.\nLe bush a tendu l’oreille.\nPas une goutte'],
  ['clfleurs', 'Une seule averse\net le désert se souvient\nqu’il est un jardin'],
  ['claprem', 'Quatre heures, il pleut.\nDans la jungle, on règle l’heure\nsur les gouttières'],
  ['harmattanStart', 'Le soleil est pâle.\nLe vent a traversé le sable\net l’a gardé sur lui'],
  ['entreeStart', 'La mer entre à pied,\nen silence, tout en blanc,\njusque chez les moutons'],
  ['canopeeStart', 'Les grands arbres fument.\nChacun garde son nuage\njusqu’à neuf heures'],
  ['blancStart', 'Plus de ciel, plus de sol.\nLe manchot marche dans du blanc\net reste debout']
);
HAIKUS.push(
  ['lacbas', 'Le lac s’est retiré.\nIl a laissé sur la vase\nle dessin des pas'],
  ['lachaut', 'L’eau est montée voir\njusqu’où allaient les fleurs.\nElle est restée']
);
HAIKUS.push(
  ['frtombe', 'Le vieil arbre tombe.\nTout de suite, la lumière\nvient voir la place'],
  ['frseme', 'Un pas en cent ans.\nLa forêt ne court jamais.\nElle arrive quand même']
);
HAIKUS.push(
  ['rxcrue', 'La rivière est montée.\nElle passe avec des branches\nsous le bras'],
  ['rxbois', 'Un tronc est couché\nau bord de l’eau qui l’a pris.\nIl devient tout blanc'],
  ['rxpris', 'Cinq petits poissons\ndans un reste de rivière\nattendent la pluie'],
  ['rxlibre', 'L’eau est revenue.\nLe bras mort ouvre sa porte :\ncinq éclairs s’en vont']
);
HAIKUS.push(
  ['lrfleur', 'La mer a verdi.\nDes fleurs trop petites pour l’œil,\nmais par milliards'],
  ['lrfete', 'Le poisson l’a su,\npuis l’oiseau, puis la baleine.\nLe large a sa table'],
  ['lrbaleine', 'Elle a traversé\nla moitié du monde bleu\npour cette soupe'],
  ['lrradeau', 'Un jardin flottant\npasse avec son locataire.\nIl n’a pas d’adresse']
);
HAIKUS.push(
  ['gtbille', 'Pour la coccinelle\nchaque goutte est une lune\nqui tombe à côté'],
  ['gtapres', 'L’averse est partie.\nAu bout de chaque brin d’herbe\nelle a laissé l’heure']
);
HAIKUS.push(
  ['eqlapins', 'Des lapins partout.\nL’herbe se fait toute petite.\nUn renard sourit'],
  ['eqfleurs', 'Moins de lapins, donc\ndes fleurs jusqu’à la rivière.\nTout se paie, tout rend']
);
HAIKUS.push(
  ['clbraise', 'Le jour s’est couché\ndans toute sa poussière.\nOn dirait un feu'],
  ['clrose', 'Il avait plu fort.\nLe ciel, tout propre, s’essaie\nà la couleur rose'],
  ['clpastel', 'Le soleil hésite\nau bord du monde, longtemps,\nsans rien réveiller'],
  ['clanneau', 'Trois soleils ce matin :\nun vrai, et deux de givre\nqui l’accompagnent']
);
HAIKUS.push(
  ['nlnuage', 'Minuit, et pourtant\nquelque chose brille encore :\nl’été dort si peu'],
  ['nlneige', 'La lune descend,\nla neige la fait remonter.\nOn y voit très bien'],
  ['nlyeux', 'Deux petits points verts.\nLe pré ne dort que d’un œil.\nLe renard, d’aucun']
);
HAIKUS.push(['flannee', 'Une année entière.\nL’arbre n’a pas bougé d’un pas\net tout a changé']);
HAIKUS.push(
  ['utsable', 'Dehors, midi brûle.\nUn mètre plus bas, quelqu’un\na les pattes froides'],
  ['utsavane', 'La maison respire.\nMille ouvrières en bas\nn’ont jamais vu l’herbe'],
  ['utjungle', 'Une feuille entre.\nDemain, ce sera un champ\nblanc comme du pain'],
  ['utrouge', 'Rien depuis des mois.\nSous la terre rouge, l’eau\ndort dans une bête'],
  ['utmont', 'La montagne est pleine\nde silence et de cristal.\nEt d’un ronflement'],
  ['utrive', 'Deux portes au couloir.\nL’une donne sur le pré,\nl’autre sur les poissons'],
  ['utrenard', 'Sous les hautes branches,\nune queue sert d’oreiller.\nLa forêt attend']
);
HAIKUS.push(
  ['utmer', 'Un petit cratère\ndans le sable. Quelqu’un, dessous,\nrespire la mer'],
  ['utrecif', 'Des millions de vies\nposées l’une sur l’autre\npour toucher le jour'],
  ['utabysse', 'Pas une lueur.\nEt pourtant tout un village\nautour du feu noir'],
  ['utvolcan', 'La pierre est liquide.\nElle se souvient du temps\noù tout l’était'],
  ['utgeyser', 'L’eau prend son élan.\nElle a tout son temps, et puis\nelle n’en a plus'],
  ['utgrotte', 'Une goutte tombe.\nLa suivante y pense encore.\nLa pierre grandit'],
  ['utplage', 'La marée efface\ntoutes les portes. Dessous,\npersonne ne s’inquiète'],
  ['utglacier', 'Neige sur la neige.\nChaque hiver est rangé là,\ndans l’ordre, en bleu'],
  ['utbanquise', 'Le plafond est clair.\nUn phoque y garde un trou d’air\ngrand comme son nez'],
  ['utlac', 'Le lac tient le ciel\nd’un côté. De l’autre, il tient\nune carpe qui rêve']
);
HAIKUS.push(
  ['utmaison', 'Je connaissais sa queue,\nson pas, son heure. Voici\nla forme de son sommeil'],
  ['utretour', 'Deux yeux dans le couloir.\nIl secoue la nuit dehors\net ferme les siens']
);
HAIKUS.push(
  ['utmarche', 'D’une porte à l’autre\nsans jamais voir le soleil.\nLa taupe fait ainsi'],
  ['utmarche', 'La terre n’a pas\nde murs. Elle a des voisins\nqui ne se voient pas']
);
HAIKUS.push(
  ['utgoutte', 'Tombée ce matin,\nelle marche dans le noir\nvers la mer, sans carte'],
  ['utbue', 'L’arbre a bu la pluie.\nDemain elle sera feuille,\npuis ombre, puis ciel']
);
HAIKUS.push(
  ['utlent', 'Une chambre de plus.\nPersonne n’a rien vu.\nOn a gratté la nuit'],
  ['utlent', 'La racine avance\nd’un doigt par an. Elle sait\ndéjà où est l’eau'],
  ['utgoutteap', 'Goutte après goutte\nla pierre apprend à descendre.\nRien ne la presse']
);
HAIKUS.push(
  ['tbdanse', 'Une salue. L’autre\nsaute. Personne ne joue\nque le vent d’avril'],
  ['tbdanse', 'Pour dire l’amour,\nla grue jette en l’air un brin\nd’herbe et le rattrape'],
  ['tbbrume', 'La brume s’assied\nau creux du marais. Les grues\nn’ont plus de jambes'],
  ['tbdrosera', 'Une goutte brille.\nLa mouche croit au matin.\nC’est une autre soif'],
  ['tbfollet', 'Une flamme bleue\ndanse sur l’eau noire. Rien\nne brûle, sauf l’heure'],
  ['tbpart', 'Le marais se tait.\nLes grues ont pris l’automne\nentre leurs ailes'],
  ['tbrevient', 'Elles sont rentrées.\nLa même mare, le même\npas, la même voix'],
  ['uttourbe', 'Cinq mille ans couché\ndans l’eau brune, le chêne\nn’a pas pris une ride']
);
HAIKUS.push(
  ['avalanche', 'Loin, un bruit d’étoffe.\nLa montagne a laissé\nglisser son manteau'],
  ['merdenuages', 'Le matin, la mer\nmonte jusqu’aux sommets. Chacun\nredevient une île'],
  ['chocardjeu', 'Il ferme les ailes,\ntombe, et les rouvre au dernier\nmoment. Pour rien. Encore'],
  ['paroi', 'Sur la pierre droite,\nun sabot, puis l’autre. Là-haut\nla roche a du goût']
);
HAIKUS.push(
  ['utfosse', 'Le bleu devient bleu,\npuis encore bleu, puis un mot\nqu’on ne connaît pas'],
  ['fosonde', 'Un grand souffle, et puis\nla queue salue. Une heure\nsans rien demander'],
  ['focalmar', 'Deux géants se croisent\ndans le noir. L’un laisse l’encre,\nl’autre la question'],
  ['foalarme', 'Quand le noir la touche\nelle appelle au feu, en bleu.\nQuelqu’un viendra bien'],
  ['fobas', 'Tout en bas, la neige\nn’est pas froide. Elle est tombée\nde tous les vivants']
);
HAIKUS.push(
  ['filsoir', 'Le soir les ramène\nun par un, contre celui\nqu’ils ont toujours su'],
  ['filrelais', 'Le même museau,\nune autre vie. Le chemin\nn’a pas été long']
);
HAIKUS.push(['privient', 'Trois pas, un arrêt.\nDeux yeux posent la question\nque personne n’ose']);
HAIKUS.push(['pistrace', 'Une plume au sol.\nL’oiseau est loin, mais l’herbe\ngarde sa place']);
HAIKUS.push(
  ['grcerfrenard', 'Le cerf et le renard :\nun long silence entre eux,\net la neige écoute'],
  ['grgeants', 'Deux géants se penchent.\nRien n’est dit. La savane\nen parle encore']
);
HAIKUS.push(
  ['etcomete', 'Elle met quatre ans\nà revenir. La nuit garde\nsa place allumée'],
  ['etfile', 'Rien ne bouge au ciel.\nC’est nous qui tournons, dit-elle,\net les astres glissent']
);
HAIKUS.push(
  ['vounuage', 'Dessus, le soleil.\nDessous, ceux qui se demandent\ns’il va faire beau'],
  ['voumart', 'Dormir en volant,\ndit le martinet. Le sol\nn’est qu’une rumeur']
);
HAIKUS.push(['sounourrice', 'Couché dans la mousse,\nle vieil arbre porte encore\ntoute une forêt']);
HAIKUS.push(['gfsus', 'Une patte en l’air.\nLe monde entier tient dans ce\npas qu’on ne fait pas']);
HAIKUS.push(
  ['regpasse', 'Un oiseau passe.\nDix têtes le suivent, puis\ndix bouches remâchent'],
  ['regsuit', 'L’un regarde au loin.\nLes autres regardent aussi.\nIl n’y a rien. Tant mieux']
);
HAIKUS.push(
  ['leccalin', 'Raté. Un museau\nse pose contre le sien.\nDemain, c’est promis'],
  ['lecvu', 'Il a réussi !\nLes autres petits, sans rien dire,\nont tout regardé']
);
HAIKUS.push(
  ['despas', 'Des pas au plafond.\nUn peu de terre est tombée\nsur le rêve d’un autre'],
  ['deseau', 'Il pleut tout là-haut.\nIci, la pluie prend le temps\nde trouver le fond'],
  ['desnid', 'Dans le noir, serrés,\ncinq petits souffles apprennent\nle même printemps']
);
HAIKUS.push(
  ['brmarais', 'La mare hésite.\nUn roseau de plus, et elle\nsera de la terre'],
  ['brpre', 'Une courbe verte.\nIci coulait la rivière.\nLes fleurs s’en souviennent']
);
HAIKUS.push(
  ['ciapres', 'Tout est arrêté.\nSous la cendre ou le limon\nune graine écoute'],
  ['cifleurs', 'Ici, l’an dernier,\non ne voyait que la perte.\nRegarde ce rose'],
  ['cijeunes', 'Dix troncs fins au vent.\nIls ne savent rien de l’heure\noù tout est tombé']
);
HAIKUS.push(
  ['a4papillons', 'Mille ailes orange\npassent sans se retourner.\nLe nord les appelle'],
  ['a4coquelicots', 'Tout le pré est rouge.\nQui donc a parlé d’amour\nsi fort cette nuit ?'],
  ['a4mulots', 'L’herbe a mille pattes.\nOn s’arrête, on n’entend plus\nque mille arrêts'],
  ['a4chouettes', 'Blanche et sans un bruit,\nelle emprunte à la lune\nun peu de son vol']
);
HAIKUS.push(
  ['bqcraque', 'La glace a craqué\ntrès loin sous le silence —\nrien n’a bougé, non.'],
  ['bqcraque', 'Plaque contre plaque\nelles se poussent depuis l’hiver\nsans se fâcher.']
);
HAIKUS.push(
  ['jrjour', 'De l’aube au soir\nil n’a presque rien fait —\nquelle journée.'],
  ['jrjour', 'Le chemin du jour\ns’allume derrière lui\npuis l’herbe l’oublie.']
);
HAIKUS.push(
  ['trborne', 'Il signe la terre\nd’un coup de patte, et repart —\npersonne n’a lu.'],
  ['trdemi', 'Le renard s’arrête\nle vent dit un nom de loup\nil fait demi-tour.'],
  ['trtour', 'Chacun à son tour\nla mare attend tout le monde\nl’eau n’est pas pressée.']
);
HAIKUS.push(
  ['vdpas', 'Le plus vieux est loin —\nalors tout le troupeau trouve\nl’herbe très bonne.'],
  ['vdplace', 'Une place vide.\nIl s’est couché tout à côté,\ncomme d’habitude.']
);
HAIKUS.push(
  ['mrmare', 'La mer est partie\nelle a oublié ici\nun morceau de ciel.'],
  ['mrhuitrier', 'Un bec orange,\nla vase ouvre et se referme —\nla mer peut attendre.'],
  ['mrretour', 'Un pas en arrière,\npuis un autre, puis l’envol —\nla mer est rentrée.']
);
HAIKUS.push(
  ['fdarbre', 'Tombé d’une forêt\nil a trouvé tout au fond\nun autre printemps.'],
  ['fdcanyon', 'La mer a creusé\nune rue sans personne\net la décore.'],
  ['fdcheminees', 'Pas de soleil ici.\nLa terre souffle, et des plumes\ns’ouvrent quand même.'],
  ['fdeponges', 'Des vases de verre\nposés là par personne\nl’eau les remplit.'],
  ['fdplaine', 'Il marche, il marche.\nMille ans de neige lente\net pas une trace.']
);
HAIKUS.push(
  ['nvveille', 'Tout le monde dort.\nUne seule reste debout\net garde la nuit.'],
  ['nvreleve', 'Un regard suffit :\nl’un se couche, l’autre écoute.\nLa nuit continue.'],
  ['nvluciole', 'Sur un dos qui dort\nune luciole s’est posée.\nElle respire aussi.'],
  ['nvreveil', 'Un œil, puis un autre —\nle matin fait le tour\nsans réveiller fort.']
);
HAIKUS.push(['gxsoir', 'Ils sont deux, puis trois.\nLe soleil n’en sait rien.\nIl descend quand même.']);
HAIKUS.push(['dbbranche', 'Debout un instant,\nle cerf goûte au feuillage\net redevient cerf.']);
HAIKUS.push(
  ['lnlaine', 'Un peu de laine\nest restée sur le vieux tronc.\nL’arbre a moins froid.'],
  ['lnoiseau', 'Il ne vole pas,\ndit l’oiseau, je déménage\nun nuage.']
);
HAIKUS.push(
  ['gxbond', 'Le ruisseau passait.\nQuelqu’un est passé dessus.\nPersonne n’est mouillé.'],
  ['gxglisse', 'Quatre pattes, quatre\navis sur la direction.\nLa glace décide.'],
  ['gxculbute', 'Tombé, relevé.\nIl regarde autour de lui :\nqui a vu ? Personne.']
);
HAIKUS.push(
  ['plbambou', 'Un peu de vent, et\nmille cannes se demandent\nqui a commencé.'],
  ['plerable', 'Rouge, puis plus rouge.\nL’érable n’a rien gardé\npour l’hiver.'],
  ['plpin', 'Le pin penche un peu.\nLa mer lui dit quelque chose\ndepuis cent ans.'],
  ['plhetre', 'Haut plafond de feuilles.\nOn baisse la voix ici\nsans savoir pourquoi.']
);
HAIKUS.push(['smgraine', 'Une seule aile,\net toute la descente\npour apprendre à voler.']);
HAIKUS.push(
  ['jableu', 'Un peu de ciel bleu\nest tombé entre les troncs.\nIl sent le printemps.'],
  ['jarayon', 'La lumière entre,\ncherche un endroit où s’asseoir,\nchange de place.']
);
HAIKUS.push(
  ['tssoleil', 'Le champ tout entier\ntourne la tête à la fois.\nQuelqu’un est entré.'],
  ['tsnuit', 'Dans le noir, sans bruit,\nle champ se tourne vers l’est.\nIl a confiance.']
);
HAIKUS.push(
  ['lilierre', 'Il monte, il monte.\nUn doigt de plus chaque année.\nL’arbre ne dit rien.'],
  ['livigne', 'La première rouge,\nc’est elle, sur le vieux tronc.\nL’automne la suit.']
);
HAIKUS.push(
  ['bdaccroche', 'Il porte une graine\net ne le sait pas. Elle a\ndes projets.'],
  ['bdtombe', 'Elle est descendue\ndu mouton, à cet arrêt.\nLe coin lui a plu.']
);
HAIKUS.push(['dldelta', 'Arrivée au bout,\nla rivière pose enfin\nce qu’elle portait.']);
HAIKUS.push(['cincle', 'Il passe à travers\nla porte la plus bruyante\ndu monde. Chez lui.']);
HAIKUS.push(['nuchapeau', 'La montagne a mis\nun nuage sur sa tête.\nElle attend quelqu’un.']);
HAIKUS.push(['brfume', 'Le lac, au matin,\nfume un peu avant de dire\nle premier mot.']);
HAIKUS.push(['neigesentier', 'Le premier a dit\npar où passer. Les autres\nont dit : bonne idée.']);
HAIKUS.push(['amicompagnon', 'L’un dit bêêê. L’autre\nne dit rien. La conversation\ndure depuis des ans.']);
HAIKUS.push(['rvcede', 'Il se souvient bien.\nAlors il regarde ailleurs\net fait le tour.']);
HAIKUS.push(['trscoin', 'L’herbe d’ici est\nla meilleure. Qui l’a dit ?\nSa mère, et la sienne.']);
HAIKUS.push(['natal', 'Ici, rien du tout.\nUn carré d’herbe pareil\naux autres. Le sien.']);
HAIKUS.push(['nvronde', 'Une tête, deux têtes,\npuis tout le pré regarde\nla même herbe bouger.']);
HAIKUS.push(['jeuloup', 'C’est toi le loup. Non,\nc’est toi. Le vrai loup regarde\net ne comprend pas.']);
HAIKUS.push(
  ['atcourt', 'Deux pattes suffisent\npour battre le vent, à quoi bon\navoir des ailes.'],
  ['atombre', 'Ses ailes ne volent\npas. À midi, tous les petits\nsavent à quoi elles servent.']
);
HAIKUS.push(['parhelie', 'Trois soleils ce soir.\nDeux ne chauffent pas. Le vrai\npresque pas non plus.']);
HAIKUS.push(['dffleurs', 'Dix ans sous le sable\npour trois jours de fleurs. Personne\nne trouve ça court.']);
HAIKUS.push(['paradisier', 'Il a tout rangé.\nIl danse comme jamais.\nElle dit : peut-être.']);
HAIKUS.push(
  ['oiseaulyre', 'Il sait tous les chants.\nLe sien, il le cherche encore\ndans la voix des autres.'],
  ['oiseaulyre', 'Un voile d’argent.\nDessous, quelqu’un raconte\ntoute la forêt.']
);
HAIKUS.push(['glissade', 'Monter pour glisser,\nglisser pour remonter. Lui\nappelle ça le matin.']);
HAIKUS.push(
  ['clframboise', 'Avant tout le monde,\nle ciel a goûté aux fruits.\nIl en a partout.'],
  ['clgivre', 'Aube de papier.\nLe froid a tout effacé\nsauf un trait de bleu.']
);
HAIKUS.push(
  ['cheminlune', 'La lune a posé\nsur l’eau un chemin qui bouge.\nIl mène à demain.'],
  ['cheminlune', 'Route de lumière.\nUn poisson passe dessous\nsans la déranger.']
);
HAIKUS.push(
  ['grandsilence', 'Une ombre a glissé.\nTout le pré retient son chant.\nPuis une note, une.'],
  ['grandsilence', 'Le silence aussi\nest un cri, quand tout le monde\nle pousse ensemble.']
);
HAIKUS.push(
  ['mgsalut', 'Tous lèvent la pince :\nquarante violons sans corde\njouent pour une seule'],
  ['mgduel', 'Pince contre pince,\nils règlent une affaire\ngrande comme un sou'],
  ['mgbouchon', 'L’eau monte, il ferme\nsa porte avec un peu de boue.\nBonne marée'],
  ['mgsaute', 'Un poisson s’en va\nà pied, par petits sauts,\nvoir autre chose'],
  ['mgperche', 'La mer est montée.\nLe poisson a grimpé dans l’arbre\npour ne pas se mouiller'],
  ['mgnageoire', 'Une voile bleue\nse lève sur trois gouttes d’eau.\nIci, c’est chez lui'],
  ['mgibis', 'Rouge sur le gris :\nils écrivent avec leur bec\nla page que l’eau lira'],
  ['mgmonte', 'L’eau touche leurs pieds.\nL’un s’en va, puis tous les autres,\nbraises dans le vent'],
  ['mgdortoir', 'L’arbre s’est couvert\nde fleurs rouges qui discutent\navant de dormir'],
  ['lamantinentre', 'Deux rochers très doux\nentrent avec la marée\nsans rien déranger'],
  ['lamantinsouffle', 'Un museau, un souffle,\nun rond qui s’élargit.\nPuis plus personne'],
  ['lamantinpetit', 'Sous la nageoire,\nle petit voit le monde\npar un coin d’ombre'],
  ['archer', 'Une goutte part.\nLe moucheron n’a pas compris\nqu’il pleuvait d’en bas'],
  ['archerrate', 'À côté. Il vise\nencore, un œil sur l’air,\nl’autre sur l’eau'],
  ['mgcreche', 'Entre les racines,\ndes requins grands comme la main\njouent aux requins'],
  ['ratonlave', 'Il lave son repas,\nles yeux perdus dans les branches,\nles mains au travail'],
  ['mgplante', 'L’arbre laisse tomber\nun crayon vert dans la vase :\nil dessine un arbre'],
  ['mgflotte', 'Un arbre s’en va\nsur l’eau, debout ou couché,\nchercher une plage'],
  ['mgechoue', 'Elle a voyagé.\nLa graine touche le fond\net dit : c’est ici'],
  ['mgluciole', 'Chacune son rythme,\npuis deux, puis dix, puis tout l’arbre\nbat d’un seul cœur'],
  ['mgbasse', 'La mer est partie.\nElle a laissé ses affaires,\nelle va revenir'],
  ['mghaute', 'L’eau monte sans bruit.\nLes arbres retroussent leurs racines\net la laissent passer']
);
HAIKUS.push(
  ['capybain', 'Le nez sur l’eau verte,\nils pensent à la même chose :\nrien, et c’est très bien'],
  ['capyplonge', 'Un aboiement — plouf !\nLa berge est vide, l’eau tremble,\nsix paires d’yeux'],
  ['capyami', 'Le caïman bâille.\nContre lui, le plus rond des amis\nbâille aussi'],
  ['capyoiseau', 'Un petit oiseau jaune\nmonte sans payer sa place.\nLe bus broute encore'],
  ['jagarbre', 'Quatre pattes pendent,\nune queue bat la mesure\nd’un rêve tacheté'],
  ['jagguette', 'Une ombre, des taches.\nLa forêt retient son souffle\net regarde ailleurs'],
  ['jagpeche', 'Du bout de la queue\nil toque à la porte de l’eau.\nUn poisson ouvre'],
  ['jagtamanoir', 'Il ouvre les bras.\nLe jaguar, qui a tout compris,\nadmire un papillon'],
  ['caimanlarme', 'Une larme salée.\nQuatre ailes viennent la boire\nau bord du dragon'],
  ['paressefeuille', 'Il tend une main.\nLe matin passe, puis midi.\nIl tient la feuille'],
  ['paressedesc', 'Une fois par semaine\nil descend voir si le sol\nest toujours là'],
  ['singenoix', 'Un caillou, une noix.\nLe troisième coup est le bon :\nsa mère l’avait dit'],
  ['singefruit', 'En haut, on gaspille.\nEn bas, on lève la tête\net on dit merci'],
  ['singealerte', 'Un cri dans les feuilles :\ntoute la forêt parle singe\nquand il faut courir'],
  ['singepoux', 'Deux doigts patients\ncherchent dans la fourrure\nun peu d’amitié'],
  ['agoutinoix', 'La coque est si dure\nque l’arbre n’a qu’un seul ami.\nIl a quatre dents'],
  ['agoutioubli', 'Il avait caché\nun trésor, il a oublié.\nUn arbre s’en souvient'],
  ['toucanlance', 'Il lance le fruit,\nouvre une porte orange,\nle ciel tombe dedans'],
  ['toucandort', 'Le bec sur le dos,\nle toucan plie sa journée\net l’éteint'],
  ['arasargile', 'Du rouge, du bleu\naccrochés à la falaise :\non prend le petit-déjeuner'],
  ['arasvol', 'Deux par deux, ils crient\nqu’ils sont là, qu’ils sont deux,\nqu’ils sont toujours deux'],
  ['colibrirecul', 'Il goûte la fleur,\nenclenche la marche arrière\net s’excuse'],
  ['tapirnuit', 'Un tuyau qui nage.\nDessous, tout un animal\ntraverse la nuit'],
  ['tapirpetit', 'Rayé, pointillé,\nle petit suit dans l’ombre\ncomme un bout de soleil'],
  ['tapirgraine', 'Il ne le sait pas :\nderrière lui, pas à pas,\nmarche une forêt'],
  ['tamanoirfourmi', 'Une minute, pas plus.\nIl faut laisser des fourmis\npour l’an prochain'],
  ['tamanoirdort', 'Il replie la nuit\nsur son long nez, et sa queue\nfait la couverture'],
  ['dendropere', 'Sur le dos du père,\nun têtard fait le voyage\nvers sa chambre d’eau'],
  ['fourmifeuille', 'La forêt se met\nen route, feuille après feuille,\nsur six petites pattes'],
  ['jacana', 'Elle marche sur l’eau.\nLe miracle a de grands doigts\net des feuilles rondes'],
  ['morphoeclat', 'Bleu — plus rien — bleu — rien.\nLe morpho épelle son nom\nentre les arbres']
);
HAIKUS.push(
  ['kangboxe', 'Les poings bien levés,\nils se disent des choses dures\nsur l’herbe et l’ombre'],
  ['kangpoche', 'Un bond, la tête en bas,\nles pattes qui dépassent encore :\nla maison se ferme'],
  ['kangsieste', 'Midi, terre rouge.\nMême les ombres cherchent\nun peu d’ombre'],
  ['kangtambour', 'Un pied frappe le sol.\nToute la plaine a levé\nles mêmes oreilles'],
  ['emeucourse', 'Il court, il court, il court.\nPuis il s’arrête et regarde\nce qu’il a fui : rien'],
  ['emeupapa', 'Sous les plumes brunes,\ncinq petits cœurs rayés —\nle père compte encore'],
  ['emeucurieux', 'Un œil orange, énorme,\nse penche sur la question.\nLa question broute'],
  ['koalafeuille', 'Une feuille. Voilà.\nLa journée fut bien remplie.\nBonne nuit, dit-il'],
  ['koalaterre', 'Vingt pas dans la poussière,\nun petit sur le dos :\ntraversée du monde'],
  ['wombatcube', 'Il pose ses cubes\ncomme on pose sa signature :\nbien droit, bien carré'],
  ['wombatabri', '« Entrez, il pleut. »\nLe terrier sent la terre chaude\net l’invité pique'],
  ['ozboule', 'Il n’y a plus personne.\nRien qu’une boule d’épines\nqui respire un peu'],
  ['echidlape', 'Cent coups de langue,\ncent portes ouvertes\nau pays des termites'],
  ['echidtrain', 'Un train sans rails,\nsans horaire ni bagages.\nLe premier, c’est elle'],
  ['ornibulle', 'Un bec, une queue,\ndes pattes. L’eau a gardé\nle reste du dessin'],
  ['kookarire', 'Quelqu’un rit là-haut.\nLe soleil, un peu vexé,\nse couche quand même'],
  ['kookaplonge', 'Il ne bouge pas.\nIl ne bouge toujours pas.\nIl est revenu'],
  ['cacabain', 'Pendus à l’averse,\nroses, trempés, enchantés :\nla douche est ouverte'],
  ['cacaenvol', 'Le ciel se fait rose\nune seconde de trop.\nPuis le bruit s’éloigne'],
  ['jardinbleu', 'Une plume, une baie,\nun morceau de ciel tombé :\ntout ce qui est bleu'],
  ['jardindanse', 'Il danse pour elle\nau bout d’une allée de brindilles.\nElle regarde le bleu'],
  ['jardinvol', 'Un voisin admire\nla collection de si près\nqu’il en part avec'],
  ['brumebleue', 'Les arbres respirent.\nLeur souffle bleuit au loin\nles heures chaudes'],
  ['ecorceuc', 'Il garde ses feuilles\net laisse tomber sa peau :\nchacun son automne']
);
HAIKUS.push(
  ['girafboit', 'Si haute, et si loin\nde l’eau. Elle écarte les pattes\net descend du ciel'],
  ['coudecou', 'Deux grands points d’appel\nse penchent l’un vers l’autre :\nqui a la question ?'],
  ['acaciaamer', 'Trop de langues bleues.\nL’arbre change de goût,\ntrès poliment'],
  ['tourguet', 'D’en haut, elle a vu.\nToute la plaine regarde\nce qu’elle regarde'],
  ['tique', 'Un bec, une tique.\nLa girafe ferme les yeux :\ncoiffeur à domicile'],
  ['dodogirafe', 'Elle dort debout,\nla tête parmi les étoiles,\nun oiseau sur l’épaule'],
  ['oreilles', 'Un oiseau lui parle\ntout au fond de l’oreille.\nÇa chatouille un peu'],
  ['crochetgerb', 'À gauche ! À droite !\nLe fennec a suivi\nla mauvaise idée'],
  ['sablegerb', 'Pas une goutte ici.\nElle se lave au sable\net brille quand même'],
  ['suismoi', '« Par ici », dit l’oiseau.\nLe ratel n’a pas de carte.\nIl a un ami'],
  ['ruchesauvage', 'Mille abeilles en colère,\nune peau épaisse,\nun très grand sourire'],
  ['cireamie', 'Le miel pour l’un,\nla cire pour l’autre.\nPersonne n’a signé']
);
HAIKUS.push(
  ['baille', 'Il bâille si grand\nqu’un peu de ciel\ny est entré'],
  ['contagion', 'Un bâillement passe\nde l’un à l’autre —\nle voilà chez vous ?'],
  ['atchoum', 'Atchoum !\nLe pré se tait un instant,\npuis recommence'],
  ['grattepuce', 'Un peu plus à gauche.\nEncore. Là.\nLe monde est parfait'],
  ['nezpapillon', 'Quelqu’un s’est posé.\nIl retient son souffle\net louche un peu'],
  ['floconnez', 'Un flocon choisit,\nparmi toute la forêt,\nle bout de son nez'],
  ['touspasse', 'Des ailes, là-haut.\nToutes les têtes tournent\nen même temps'],
  ['revecourt', 'Couché dans l’herbe,\nil court. Personne ne sait\nce qu’il poursuit'],
  ['roulade', 'Les pattes au ciel :\nvue d’ici, la planète\nest un plafond'],
  ['jeufeuille', 'Il a pris la feuille.\nLa feuille l’a pris aussi :\négalité'],
  ['tournequeue', 'Il court après lui.\nÀ la fin du troisième tour\nil s’est rattrapé']
);
HAIKUS.push(
  ['rendezvous', 'Un, puis dix, puis mille.\nLe soir a trouvé\nde quoi écrire'],
  ['vaguenoire', 'Le faucon plonge —\nla nuée ouvre la main,\nil n’y a personne'],
  ['fauconpart', 'Trois fois il a cru\ntenir le nuage. Il rentre\navec un peu d’air'],
  ['pluieoiseaux', 'Averse de plumes :\nchaque roseau reçoit\nsa part de la nuit'],
  ['dortoir', 'Dans les roseaux noirs,\nmille voix racontent le jour.\nNul n’écoute, tous parlent'],
  ['exode', 'L’aube jette un caillou\ndans l’étang des oiseaux :\nles ronds s’envolent'],
  ['nuitchampi', 'Hier, rien du tout.\nCe matin, sous le chêne,\nun village à toits bruns'],
  ['spores', 'Une goutte tombe.\nLa vesse-de-loup soupire\nmille champignons'],
  ['limacemange', 'Repas de limace :\nle toit de la maison,\nen commençant par le bord'],
  ['pointepieds', 'Huit pointes de pieds,\nun fil lancé vers le ciel.\nElle attend le bus'],
  ['envolfil', 'Elle lâche l’herbe.\nPour tout bagage, un fil,\npour pilote, le vent'],
  ['filvierge', 'Matin d’octobre.\nQuelqu’un a recousu\nle pré pendant la nuit'],
  ['bajoues', 'Deux joues, six graines.\nNe lui demandez rien,\nil a la bouche pleine'],
  ['grenier', 'Sous l’herbe, un grenier.\nL’hiver peut frapper :\non a tout compté'],
  ['hamsterfile', 'Le hamster a disparu. Les graines, elles, l’attendent.'],
  ['partage', 'L’ours laisse les arêtes.\nLe renard dit merci\nà la rivière'],
  ['corbeauplat', 'Trois corbeaux polis\nattendent que l’ours s’en aille,\npuis ne le sont plus'],
  ['merbrume', 'Le pré est une mer.\nDeux bois de cerf y naviguent,\nsans se presser']
);
HAIKUS.push(
  ['craquele', 'La mare s’en va.\nElle laisse sur la boue\nson plan de la ville'],
  ['derniereflaque', 'Un reste de ciel\nau fond d’une assiette de boue.\nQui finit son verre ?'],
  ['treve', 'Le renard a soif.\nLe lapin aussi. Midi\nfait la loi pour deux'],
  ['tousmare', 'Cornes, groins, longues oreilles :\nautour du dernier verre d’eau\npersonne ne pousse'],
  ['nuagenoir', 'Pas un souffle d’air.\nAu bout du pré, un nuage\nmonte l’escalier'],
  ['petrichor', 'Première goutte —\nla terre ouvre la bouche\net sent bon'],
  ['delivre', 'La mare est pleine.\nLe ciel y remet ses pieds\nun à la fois'],
  ['choeurcigale', 'Toutes à la fois —\nle soleil a trouvé\nle bruit qu’il fait'],
  ['cigaletait', 'Plus rien. Le silence\na la taille exacte\nde mille cigales'],
  ['cigalealarme', 'Un pas vers le tronc.\nLa première se tait, puis l’arbre,\npuis le bois entier'],
  ['mue', 'Sept ans dans le noir,\nun soir pour quitter sa robe.\nLa robe tient toujours'],
  ['bainpoussiere', 'Le plus propre des bains\nse prend dans la poussière :\nsept moineaux d’accord'],
  ['huppeouvre', 'Elle se pose,\nouvre l’éventail, le ferme —\nil fait si chaud'],
  ['huppelance', 'Lancer la larve,\nla cueillir au vol. Saluer.'],
  ['mirage', 'Un lac, là-bas.\nPlus près : du sable, très fier\nde sa plaisanterie']
);
HAIKUS.push(
  ['grebesalut', 'Il dit oui, dit non,\nelle dit non, puis oui :\nl’eau écoute'],
  ['grebedanse', 'Debout sur l’étang,\nune herbe au bec pour bouquet —\nla vase applaudit'],
  ['grebenid', 'Un radeau d’herbes.\nTrois œufs. Le monde tangue\nà peine.'],
  ['grebepous', 'Sur le dos rayé\nde leur père-barque, trois\ncapitaines dorment'],
  ['ronde', 'Lune de mars —\nquatre lièvres écrivent\nun cercle, l’effacent'],
  ['lievreboxe', 'Elle a dit non\navec les deux pattes avant.\nUn peu de duvet'],
  ['lievrecouple', 'Le dernier qui court\nest le premier qu’elle attend.'],
  ['zigzag', 'Droite, gauche, rien :\nle renard mord dans le vent\nun lièvre passé'],
  ['arene', 'Avant le soleil,\ncinq petites lyres noires\naccordent le pré'],
  ['tetrasaut', 'Un bond, un sifflet,\nles ailes blanches s’allument —\nregardez-moi, moi'],
  ['defi', 'Deux coqs, front à front.\nIls ont tout, sauf l’envie\nde se faire mal'],
  ['choixpoule', 'Elle traverse\ntout ce bruit, sans se presser,\net s’arrête là'],
  ['concert', 'L’une, puis l’autre.\nEntre deux notes, la mare\ngarde la place'],
  ['silence', 'Un pas. Le concert\nse referme comme un livre.\nAttendez. Il rouvre.'],
  ['emballe', 'Il plie, il noue,\nil n’a que de la soie\net huit mains'],
  ['cadeau', 'Une mouche, un ruban :\nelle défait le paquet\nsans lever les yeux'],
  ['cadeauvide', 'Joli papier.\nRien dedans. Il court encore.'],
  ['faitlemort', 'Il fait le mort\navec beaucoup de talent\net un cadeau'],
  ['ressuscite', 'Le mort va mieux.\nLe printemps soigne tout.']
);
HAIKUS.push(
  ['boreale', 'La nuit remue\nses rideaux verts et violets —\npersonne n’applaudit'],
  ['boreale', 'L’aurore se penche\nsur le lac pris par la glace\net se trouve belle'],
  ['boreale', 'Le ciel fait du bruit\nmais seulement pour les yeux.'],
  ['terriermarmotte', 'Six souffles, un seul :\nsous deux mètres de silence\nl’été est en boule'],
  ['terriermarmotte', 'Cinq battements par minute. Le temps qu’il faut pour rêver d’herbe.'],
  ['terrierours', 'Tanière d’hiver —\nla montagne sur la montagne\nrespire à peine'],
  ['terrierblaireau', 'Il a changé la paille,\nfermé la porte, soufflé\nla lampe du jour'],
  ['terrierherisson', 'Sous les feuilles mortes\nune boule de sommeil —\nmarchez doucement'],
  ['serres', 'Les biches en cercle :\nau centre de la nuit froide\nun peu de juillet'],
  ['boule', 'Huit plumes, huit becs,\nune seule boule ronde\nsur la branche nue'],
  ['milieu', 'Celle du bout a froid :\nelle passe au milieu.\nPersonne ne dit rien.'],
  ['ficelle', 'L’une part, puis l’autre,\npuis l’autre — un collier qui file\nd’arbre en arbre'],
  ['mulote', 'Tête sous la neige,\nla queue seule dit encore :\nc’était bien là'],
  ['muloterate', 'Il a plongé juste.\nLa souris aussi.'],
  ['glacechante', 'La glace a chanté —\nun long fil d’argent tendu\nd’une rive à l’autre'],
  ['ebroue', 'Il secoue l’hiver\nde son dos, et repart\nun peu plus léger'],
  ['paquet', 'La branche se lasse :\npouf. Tout le bois se retient\nde rire'],
  ['goutte', 'Goutte. Puis goutte.\nLe printemps compte tout bas\navant de sauter'],
  ['perceneige', 'Il baisse la tête\nmais c’est lui, le tout petit,\nqui a percé l’hiver'],
  ['reveil', 'Il sort, il plisse\nles yeux. L’herbe aussi vient\nde se réveiller']
);
HAIKUS.push(
  ['kitrate', 'Bond de trop,\nculbute dans l’herbe —\nla mère regarde ailleurs'],
  ['kitrate', 'On apprend à tomber avant d’apprendre à sauter.'],
  ['kitbond', 'Quatre pattes, un nez,\ntout retombe à sa place —\nil était un renard'],
  ['faontombe', 'Quatre baguettes\nqui ne sont pas d’accord :\nun faon se lève'],
  ['faondebout', 'Il tremble, il tient.\nLe monde vient de gagner\nun mètre de haut'],
  ['cabriole', 'Il court en rond\nautour de tout ce qu’il connaît :\nsa mère'],
  ['queue', 'La proie est immense.\nElle ouvre un œil, elle soupire,\nelle remue la queue'],
  ['louvcouac', 'Le chœur est grave —\nune petite voix s’y glisse\net se casse'],
  ['louvhurle', 'Ce soir la lune\na entendu une voix neuve.\nElle a fait semblant de rien'],
  ['ourson', 'Deux empreintes :\nune grande, et dedans\nune petite'],
  ['imite', 'Tout ce qu’elle fait, il le refait, en plus petit et de travers.'],
  ['oursculb', 'L’ourson s’est vu grand.\nLa terre, patiente,\nle remet à sa place'],
  ['canecole', 'Un, deux, trois derrières\nde duvet vers le ciel —\nle ruisseau fait l’école'],
  ['bordnid', 'Au bord du nid\nil compte jusqu’à trois,\nplusieurs fois'],
  ['volrate', 'Presque.'],
  ['premiervol', 'En bas, l’herbe.\nEn haut, la branche. Entre les deux,\ntoute son enfance'],
  ['grandit', 'Hier il dormait contre elle.\nCe soir il choisit\nsa propre colline'],
  ['filedattente', 'Une seule corolle —\nla deuxième abeille tourne\nen attendant l’heure'],
  ['filedattente', 'Chez les abeilles aussi, il y a une salle d’attente. Elle est en plein ciel.'],
  ['pousse', 'Pousse-toi un peu —\nd’une aile à l’autre, la branche\nfait de la place'],
  ['pousse', 'Sept oiseaux, une branche, et chacun trouve qu’il a la meilleure place.'],
  ['boue', 'Après la pluie\nle chemin se met à écrire\navec tous les pieds'],
  ['boue', 'La terre mouillée ne sait pas garder un secret.'],
  ['pisteur', 'Deux longues, deux courtes,\nun trident, un petit cœur fendu —\nqui est passé là ?'],
  ['pisteur', 'Lire le sol, c’est arriver en retard et tout savoir quand même.'],
  ['horloge', 'La primevère d’abord,\npuis la pâquerette, puis l’autre\nl’heure sans horloge'],
  ['horloge', 'Le coquelicot attend toujours que le soleil soit bien réveillé.'],
  ['tourne', 'Toute la journée\nelles le suivent du regard\nsans changer de place'],
  ['tourne', 'Une prairie entière qui tourne la tête en même temps.'],
  ['mousse', 'Elle a soif des mois.\nTrois gouttes, et la voilà verte\ncomme au premier jour'],
  ['mousse', 'La mousse ne pousse pas vite. Elle a tout le temps des pierres.'],
  ['regard', 'Elle lève la tête.\nUn instant, c’est vous\nqu’on contemple'],
  ['regard', 'Il vous a vu. Il décide que vous faites partie du paysage.'],
  ['rasdusol', 'Vu d’ici,\nun brin d’herbe a tout d’un arbre\nl’arbre, tout d’un ciel'],
  ['rasdusol', 'Le monde ne rapetisse pas. C’est nous qui arrivons enfin à sa taille.'],
  ['toile', 'Cent fils tendus,\npuis elle s’assoit au centre\nla main sur chacun'],
  ['rosee', 'La nuit a déposé une goutte sur chaque fil. Le soleil vient les reprendre, une par une.'],
  ['rosee', 'Collier de l’aube —\nl’araignée n’a rien demandé,\nelle le porte bien'],
  ['prise', 'Un fil tremble. Tout le reste de l’univers peut attendre.'],
  ['escpluie', 'Il pleut. Une à une,\nles petites maisons rondes\nse mettent en route'],
  ['escdeux', 'Ils se sont croisés à toute allure. Cela a pris la matinée.'],
  ['chrysalide', 'Elle ferme la porte\net défait tout ce qu’elle était,\nsans aucun plan'],
  ['eclopap', 'Un pli, puis un autre —\nce qui rampait hier matin\ndéplie deux couleurs'],
  ['envolpap', 'Personne ne lui a appris. Il lâche la tige, et l’air le tient.'],
  ['lucanes', 'Deux armures noires\npour un morceau d’écorce —\nle soir ne juge pas'],
  ['lucanejet', 'Six pattes au ciel. L’honneur est sauf : personne n’a vu, sauf vous.'],
  ['verluisants', 'Dans l’herbe, une lampe\npas plus grande qu’une graine\ndit seulement : ici'],
  ['lanterne', 'Il est arrivé. Elle éteint : ce n’est plus la peine.'],
  ['belledenuit', 'Le jour ne saura rien\nde cette fleur qui s’ouvre\nquand il a le dos tourné'],
  ['sphinx', 'Il boit sans se poser, comme on lit debout un livre qu’on aime.'],
  ['chutenoct', 'Un cri qu’on n’entend pas.\nLe papillon ferme ses ailes\net devient caillou'],
  ['chassenoct', 'Cette fois, l’oreille a perdu, le cri a gagné.'],
  ['paon', 'Elle ne chante pas,\nn’allume rien. Le vent seul\nporte la nouvelle'],
  ['paondeux', 'Il a remonté la nuit, un parfum après l’autre.'],
  ['crapauds', 'Une seule nuit l’an\nils traversent tout le bois\nvers l’eau de leur enfance'],
  ['crapmare', 'La mare était vide hier. Ce soir, elle ne tient plus en place.'],
  ['rond', 'Ils se sont assis en rond après la pluie. On ne sait pas ce qu’ils attendent.'],
  ['elephpart', 'Le vent a changé.\nLa plus vieille se met en marche,\npersonne ne demande où.'],
  ['elephretour', 'Même sable, même arbre.\nIls reviennent sans se presser\nlà où ils sont nés.'],
  ['elephla', 'L’herbe est là, comme promis. Personne n’avait douté.'],
  ['memoire', 'Le sable avait tout refermé. Elle creuse juste au bon endroit.'],
  ['heritage', 'Celle qui savait\nn’est plus là. Sa fille creuse\nau même endroit.'],
  ['trompe', 'Une trompe neuve,\nça part à droite, ça revient,\nça trempe les pieds.'],
  ['trompe2', 'Une gorgée entière, du premier coup. Il regarde si on l’a vu.'],
  ['grandi', 'Il ne tient plus la queue de personne. C’est à lui qu’un jour on tiendra la sienne.'],
  ['naissel', 'Le cercle s’ouvre.\nAu milieu, sur quatre pattes,\nun peu de travers'],
  ['matriarche', 'Elle s’est couchée.\nLes autres restent un moment,\npuis l’une d’elles avance.'],
  ['semis', 'Un fruit mangé là-bas, un arbre ici. L’éléphant jardine en marchant.'],
  ['flampart', 'L’eau devient froide.\nUn premier s’élève, et la lagune\nle suit tout entière.'],
  ['flamretour', 'Une ligne rose à l’horizon. La lagune a gardé la place.'],
  ['envolee', 'Chacun vole un peu\ndans le vent de celui de devant.\nLa route est moins longue.'],
  ['nidf', 'Une becquée de boue,\npuis une autre. À la fin\nc’est une maison.'],
  ['oeuf', 'Un seul œuf, tout en haut d’une tour. L’eau peut monter.'],
  ['releveflam', '« À toi. » Il se lève, l’autre s’assoit. L’œuf n’a rien senti.'],
  ['eclosion', 'La coquille cède.\nCe qui en sort est tout gris.\nLe rose viendra.'],
  ['lait', 'Un lait rouge, versé goutte à goutte. Les parents y laissent leur couleur.'],
  ['creche', 'Tous les petits gris\nmarchent derrière deux grandes.\nLes parents déjeunent.'],
  ['envoljeune', 'Hier il courait. Ce matin, l’eau est restée en bas.'],
  ['baleinesud', 'Elles ont mangé tout l’été. Maintenant elles descendent, lentement, vers l’eau tiède.'],
  ['baleinenord', 'Vers les mers froides,\nun long chant avance devant,\nle corps vient après.'],
  ['veau', 'Premier souffle.\nSa mère l’a poussé du front\njusqu’au ciel.'],
  ['aularge', 'Il s’éloigne un peu, puis un peu plus. Elle chante, il répond.'],
  ['monpart', 'Des ailes d’orange\nse rassemblent dans un pré.\nLe froid est derrière.'],
  ['monvol', 'Il pèse moins qu’une feuille, et traverse un monde.'],
  ['mongrappe', 'L’arbre n’a plus de feuilles. Il a des papillons.'],
  ['monretour', 'Un rayon plus chaud. L’arbre s’ouvre, et s’envole.'],
  ['monfin', 'Aucun d’eux n’a fait tout le voyage. La route, elle, est entière.'],
  ['ecole', 'Une vague minuscule. Les grandes font semblant de ne pas avoir vu.'],
  ['ecole2', 'Cette fois l’eau se lève.\nLe petit se retourne :\nvous avez vu ?'],
  ['mermaigre', 'Le banc a maigri. Les fous n’insistent pas : ils vont voir plus loin.'],
  ['eleph', 'Elle a connu l’eau\nici, il y a longtemps —\nle sable s’en souvient'],
  ['eleph', 'Cinq ombres en file\nla plus petite tient bon\nla queue de la grande'],
  ['puits', 'Un pied, une trompe\net sous la poussière chaude\nun morceau de ciel'],
  ['puits2', 'On ne remercie pas l’éléphant. On boit.'],
  ['rempart', 'Quatre murs gris\nau milieu, deux petites\noreilles curieuses'],
  ['recueil', 'Longtemps ils se taisent\nune trompe suit la courbe\nd’un os qu’elle connaît'],
  ['gardebec', 'Un pas de géant\nune sauterelle s’envole\npas bien loin'],
  ['gardeboeuf', 'Avoir un ami plus grand que soi est utile. Avoir un ami qui voit plus loin aussi.'],
  ['drongoruse', 'Il crie au danger\ntous les trous se referment\nle ver est à lui'],
  ['drongorate', 'Le menteur a crié. Le suricate a levé un sourcil, puis repris son repas.'],
  ['cobra', 'La corde se lève\nen face, huit petits poings\nde fourrure debout'],
  ['flamant', 'La tête à l’envers\nil lit la vase, et le soir\ns’écrit sur ses plumes'],
  ['parade', 'Gauche, droite, gauche\nle marais entier hésite\npuis tombe d’accord'],
  ['nuagerose', 'Le lac se déchire\net tout ce qu’il avait de rose\npart sans un regret'],
  ['fous', 'Des flèches blanches\ntrouent la mer, puis remontent\nbouchons étonnés'],
  ['fou', 'On l’appelle fou. Il touche à chaque fois.'],
  ['fousaide', 'L’orque pousse d’en bas\nle fou tombe d’en haut — entre eux\nle banc cherche un bord']
);
HAIKUS.push(
  ['requin', 'Un aileron passe\nla mer retient ses poissons\nle temps d’une ronde'],
  ['orque', 'Quatre souffles blancs\nl’un après l’autre — la famille\ncompte ses vivants'],
  ['barracuda', 'Mille lames d’argent\ntournent autour de rien\net ce rien les tient'],
  ['tornade', 'Personne ne mène. C’est pour cela que ça tourne si bien.'],
  ['poulpe', 'La pierre a cligné\npuis la pierre est partie\nsur ses huit chemins'],
  ['encre', 'Il a écrit « je n’étais pas là », et l’eau l’a cru.'],
  ['anguille', 'Un jardin d’anguilles\nsalue le courant qui passe —\nun pas, plus personne'],
  ['langfile', 'Une antenne tendue\nsur l’épaule de la nuit\nla file avance'],
  ['rosace', 'Dos à dos, on n’a plus de dos.'],
  ['laminaire', 'Forêt sans oiseaux\nle vent s’y appelle houle\net l’ombre, poisson'],
  ['laminaire', 'Sous la mer aussi, les arbres cherchent la lumière.'],
  ['fumeur', 'Là où rien ne luit\nla terre souffle sur ses braises\net quelqu’un en vit'],
  ['spirale', 'Un pas vers le chaud\nun pas pour rendre la place —\nl’hiver tourne en rond'],
  ['spirale', 'Personne n’a dit « après vous ». Tout le monde l’a fait.'],
  ['carrousel', 'Elles tournent, tournent,\net l’argent se fait plus petit\nau creux de la ronde'],
  ['vague', 'Elles ont poussé la mer jusque sur la glace.'],
  ['parabole', 'Un arc sans flèche\nfile sous la peau de l’eau\nla cible scintille'],
  ['requinfuit', 'Même le requin connaît plus grand que lui.'],
  ['houspille', 'Les dauphins ont dit non, tous ensemble.'],
  ['filet', 'Elle souffle un mur\nplus léger qu’un collier —\nnul ne le traverse'],
  ['filetgueule', 'La mer s’ouvre, avale, se referme. Un rond, puis plus rien.'],
  ['thon', 'Des coureurs d’acier\ntraversent le bleu du monde\nsans jamais dormir']
);
HAIKUS.push(
  ['corail', 'Sous la vitre d’eau\nune ville sans serrure —\nchacun loge l’autre'],
  ['corail', 'Le corail est un animal, une plante et une pierre. Il n’a jamais choisi.'],
  ['clown', 'Il charge un géant\npuis rentre dans ses rideaux\nle cœur en tambour'],
  ['soin', 'Gueule grande ouverte\nle petit poisson y entre —\nla faim peut attendre'],
  ['soin', 'La confiance tient dans un poisson bleu, long comme un doigt.'],
  ['triche', 'Une seule bouchée —\ntoute une réputation\nà refaire demain'],
  ['duo', 'Il secoue la tête\ndevant la porte de l’autre.\nLa chasse est ouverte'],
  ['duoprise', 'L’un barre la porte, l’autre fouille la maison.'],
  ['gobie', 'Elle ne voit rien\nil ne sait pas creuser —\nle terrier est là'],
  ['pagure', 'Maison trop étroite —\nil emporte en déménageant\nsa voisine du dessus'],
  ['manta', 'Elle bat des ailes\ncomme si l’eau était l’air\net l’air un souvenir'],
  ['boucle', 'Au bord de la nuit\nla raie dessine des ronds\net boit la lumière'],
  ['mantasaut', 'Un instant oiseau —\nla mer la reprend\nsans rien demander'],
  ['mantasoin', 'Même les géantes attendent leur tour.'],
  ['tortuesoin', 'La vieille tortue ferme les yeux. On lui brosse le dos.'],
  ['recifponte', 'Une nuit par an\nle récif neige à l’envers —\nrose vers la lune'],
  ['blanchi', 'Trop chaud cet été —\nle corail retient son souffle\nblanc comme un silence'],
  ['couleurs', 'Les algues sont revenues. Le récif reprend ses couleurs.'],
  ['baleinesaut', 'Elle quitte la mer\nle temps d’apercevoir l’herbe\net puis elle y rentre']
);
HAIKUS.push(
  ['geaicri', 'Un cri dans les branches —\ntoute la forêt relève\nla tête d’un coup'],
  ['geaicri', 'Le geai n’aide personne. Il ne sait simplement pas se taire.'],
  ['bond', 'Il était rocher\nil était ombre, il était herbe —\nil est lynx'],
  ['bondrate', 'Bond trop court. Le lynx\nse lèche une patte, comme si\nde rien n’était'],
  ['mere', 'Quatre sabots fins\nentre le monde et son faon —\nle lynx s’en va'],
  ['gland', 'Un gland dans la mousse\nle geai compte ses trésors\net se trompe d’un'],
  ['chene', 'Un oubli de geai : deux feuilles, déjà.'],
  ['sifflet', 'Un trait dans l’air froid —\nplus une marmotte, plus rien\nque l’herbe qui tremble'],
  ['boxe', 'Deux marmottes debout. Aucune ne sait plus pourquoi.'],
  ['coloc', 'Même porte, deux noms\nl’un sort quand la lune entre\nl’autre dort encore'],
  ['fouille', 'Le masque rayé\nretourne un carré de nuit\npour trouver un ver'],
  ['coucou', 'Deux notes au loin\nle printemps les reconnaît\net sort de son lit'],
  ['ruse', 'Un œuf de plus. Le merle compte mal.'],
  ['geant', 'Son petit est grand\nsi grand qu’il lui faut monter\nsur son dos pour l’aimer'],
  ['ponte', 'La mer la dépose\nelle confie à la nuit\nses cent petites lunes'],
  ['course', 'Si petits, si vite —\nl’horizon plus clair que tout\nles appelle par leur nom'],
  ['salut', 'Une pince se lève\npuis dix, puis toute la plage\ndit bonjour au soir'],
  ['garde', 'Une goutte sucrée\ncontre un peu de courage —\nvieux contrat d’été'],
  ['coccinelle', 'La coccinelle atterrit, range ses ailes, et passe à table.'],
  ['cercle', 'L’herbe, le mouton,\nla terre, et l’herbe à nouveau —\npersonne ne part'],
  ['cercle', 'Tout ce que la lumière touche se prête, et se rend.'],
  ['adieu', 'La vieille brebis\nchoisit l’endroit le plus doux —\nle troupeau se tait'],
  ['adieu', 'Les feuilles ont tourné un moment, puis le vent les a emmenées.'],
  ['releve', 'Hier il jouait\naujourd’hui la troupe attend\nqu’il fasse un pas'],
  ['louveteau', 'Des pas dans des pas\nle plus petit des loups\napprend la neige'],
  ['faon', 'Un faon se lève. Le monde fait de même.'],
  ['curee', 'Très haut, un cercle\nil n’est pas pressé, il sait\nque tout redescend'],
  ['os', 'Un os sur la pierre\ndeux fois, trois fois — la montagne\nlui sert de marteau'],
  ['boule', 'Sa boule est un monde\nil le pousse à reculons\nles yeux au soleil'],
  ['voielactee', 'Sous la Voie lactée, un scarabée sait où il va.'],
  ['necro', 'Deux petits veilleurs\nen habit noir et orange\nreferment la terre'],
  ['tronc', 'L’arbre s’est couché\nles champignons, un par un,\nallument leurs lampes'],
  ['refleurit', 'Ici dormait un ami\nles coquelicots\nsont un peu plus grands'],
  ['arbrene', 'Il y a une pousse, là où il aimait se coucher.'],
  ['envol', 'Souffle, et la prairie\nse défait en parachutes —\noù iras-tu, toi ?'],
  ['semeur', 'La mûre voyage\ndans le ventre d’un merle —\nbuisson en chemin'],
  ['tirever', 'L’un tire en haut\nl’autre tire en bas — la pluie\ncompte les points'],
  ['merle', 'Le soir sur la branche\nun merle range le jour\nnote après note'],
  ['saut', 'Contre la cascade\nle saumon jette son corps —\nencore, et encore'],
  ['saut', 'Il pourrait attendre en bas. Il saute.'],
  ['oursaumon', 'L’ours ouvre la gueule\nla rivière, en passant,\ny dépose un éclair'],
  ['foretnourrie', 'L’ours a laissé les restes au pied de l’arbre. La mer nourrit la forêt.'],
  ['frai', 'Au bout du voyage\nquelques perles orangées\nsous le gravier froid'],
  ['alevin', 'Longs comme un cil\nils suivent l’eau qui descend\nsans se retourner'],
  ['plongeon', 'Une flèche bleue\nla surface se referme —\nseule la branche bouge'],
  ['cornes', 'Un choc de cornes\npuis un autre — la montagne\ncompte les points'],
  ['cimes', 'Le bouquetin regarde en bas. En bas, personne ne le regarde.'],
  ['barrage', 'Les castors ont fini\nle ruisseau s’est arrêté\npour voir le ciel'],
  ['rupture', 'Le barrage a cédé\nl’étang court vers la mer —\non recommencera'],
  ['plaf', 'Une queue claque sur l’eau. Tout le monde a compris.'],
  ['gober', 'Un cercle sur l’eau\nla mouche n’a pas eu le temps\nde le regarder'],
  ['cycle', 'Partie de la mer\nrevenue à la mer — la goutte\nn’a rien oublié'],
  ['cycle', 'Rien ne se perd. La pluie d’hier est le nuage de demain.'],
  ['versant', 'Le nuage monte\nil laisse tout au sommet\net passe, léger'],
  ['versant', 'La montagne garde la pluie d’un côté, et le soleil de l’autre.'],
  ['orographe', 'Contre la montagne\nle nuage gris s’accoude\net se met à pleurer'],
  ['seve', 'L’arbre boit la pluie\net la rend au ciel, tout bas,\npar toutes ses feuilles'],
  ['feuille', 'Petite feuille\nle ruisseau l’emmène voir\nce qu’est la mer'],
  ['crue', 'L’orage est passé —\nmaintenant c’est le ruisseau\nqui gronde à sa place'],
  ['crue', 'L’eau brune raconte la montagne en désordre.'],
  ['debacle', 'Un craquement clair\nl’hiver descend la rivière\nen petits morceaux'],
  ['gue', 'Sabots dans l’eau vive\nle troupeau passe à gué\nle ciel se recolle'],
  ['joint', 'Deux filets d’eau fraîche\nse rejoignent sans un mot\net changent de nom'],
  ['erosion', 'Goutte après goutte\nla montagne apprend la forme\nde ses vallées'],
  ['erosion', 'La pluie est un sculpteur très lent, et très têtu.'],
  ['nenuphar', 'Un saut, un rond d’eau\nla feuille plie sous la grenouille\npuis se souvient'],
  ['gobe', 'Libellule bleue —\nun clapotis, et l’air garde\nla place vide'],
  ['champi', 'Nuit de pluie douce\nau matin la forêt porte\ncent petits chapeaux'],
  ['champimiam', 'Le sanglier ne connaît pas le nom des champignons. Il les aime tous.'],
  ['pengfile', 'Un pas, puis un pas\nla file des manchots\ncoud la banquise'],
  ['pengfile', 'La mer est à dix minutes, à la vitesse d’un manchot.'],
  ['pengjump', 'Au bord de l’eau noire\nchacun laisse poliment\npasser les autres'],
  ['pengjump', 'Le premier saute. Les autres avaient toujours voulu sauter.'],
  ['pengfish', 'Sous la mer, enfin\nil se souvient qu’il est\nun oiseau'],
  ['pengout', 'Un manchot sort de l’eau comme un bouchon de champagne.'],
  ['pengfeed', 'Bec contre bec\nla mer entière tient\ndans une bouchée'],
  ['tortue', 'Vent sur la banquise\ncelui du bord fait le tour\net se réchauffe'],
  ['tortue', 'Personne ne commande la tortue. Tout le monde a chaud.'],
  ['pengseal', 'Un phoque passe. Les manchots se découvrent un urgent besoin de glace.'],
  ['pengbow', 'Deux manchots se saluent, très bas, comme de vieux diplomates.'],
  ['pengslide', 'Pourquoi marcher quand on a un ventre ?'],
  ['sealfish', 'Le phoque ne chasse pas le banc : il le traverse.'],
  ['suri', 'Neuf suricates, dix-huit yeux, et un seul qui regarde le ciel.'],
  ['suri', 'Debout sur la butte\nil garde le ciel à l’œil\npour ceux qui creusent'],
  ['guard', 'Ventre plein, je monte\nventre vide, je descends —\nla garde est tenue'],
  ['surialarm', 'Un cri dans le sable\nneuf ombres disparaissent\nl’aigle a vu du vent'],
  ['surisafe', 'L’aigle remonte. En bas, il n’y a plus que des trous.'],
  ['surilisten', 'Le lézard a compris l’alerte sans parler la langue.'],
  ['suribask', 'Le premier soleil\nils lui offrent leurs ventres\navant de creuser'],
  ['suripup', 'Le petit a tout réclamé, tout reçu, et réclame encore.'],
  ['grillon', 'Dans l’herbe sans lune\nun grillon pose une note\nquelqu’un la reprend'],
  ['chorus', 'Mille horloges d’herbe\ns’écoutent, se corrigent —\nune seule nuit'],
  ['chorus', 'Aucun grillon ne bat la mesure. Le pré, lui, est parfaitement en rythme.'],
  ['hush', 'Un pas dans le noir\nle silence fait un rond\npuis l’herbe reprend'],
  ['trail', 'Nul n’a tracé la route\nmille pas distraits\nont couché l’herbe'],
  ['trail', 'Un sentier, c’est une habitude que la terre a prise.'],
  ['nut', 'Trois coups de patte\nl’automne met sous terre\nun peu de son or'],
  ['nutfind', 'Sous la neige, l’écureuil retrouve ce qu’il avait promis à l’hiver.'],
  ['sprout', 'Noisette oubliée —\nla mémoire qui flanche\nplante la forêt'],
  ['sprout', 'Un oubli vient de sortir de terre. Il a deux feuilles.'],
  ['browse', 'Le lapin a croqué un arbre entier. Il était très petit.'],
  ['treefall', 'Le vieil arbre tombe\nle ciel descend d’un coup\njusqu’aux fougères'],
  ['kit', 'Museau dans le vent\nle renardeau découvre\nque la nuit sent bon'],
  ['flux', 'Des lapins, des lapins\nl’herbe se demande\ncombien de matins'],
  ['reflux', 'Plus un bond dans l’herbe\nelle en profite, tout bas,\npour redevenir haute'],
  ['ruche', 'La ruche bourdonne. Quelqu’un, là-dedans, connaît le chemin des fleurs.'],
  ['ruche', 'Au bout de la branche\nune maison qui murmure\nle nom des prés'],
  ['danse', 'Un huit dans la cire\nle soleil pour boussole —\nvoilà où sont les fleurs'],
  ['danse', 'Une abeille danse. Les autres prennent des notes avec leurs antennes.'],
  ['beeseed', 'Poussière de pollen\nelle passe sans savoir\nqu’elle plante un jardin'],
  ['essaim', 'Grappe suspendue\nmille ailes repliées\nqui cherchent un toit'],
  ['essaim', 'La vieille ruche déborde. Un essaim s’en va, sans bagages.'],
  ['quorum', 'Personne n’a tranché\npourtant toutes s’envolent\nvers le même arbre'],
  ['sardine', 'Mille éclats d’argent\nun seul virage —\nla mer a cligné'],
  ['sardine', 'Un banc de sardines passe. On dirait une pensée qui change d’avis.'],
  ['mill', 'Elles tournent, tournent\nchacune suit la suivante\nle rond n’a pas de tête'],
  ['mill', 'Les sardines tournent en rond, et la mer avec elles.'],
  ['schoolsplit', 'Un caillou dans l’eau\nle banc s’ouvre comme une main\net se referme'],
  ['schoolfear', 'Le banc se serre. Quand on a peur, on se rapproche.'],
  ['schoolfear', 'Une ombre arrive\nle banc éclate en étoile\npuis redevient lune'],
  ['dolphhunt', 'Trois dos dans la vague\nle banc devient boule\nla mer se met à bouillir'],
  ['gulldive', 'Elle ferme les ailes\ntombe comme une pierre —\nremonte avec un éclair'],
  ['heronsard', 'Le héron attendait depuis ce matin. La sardine, non.'],
  ['ants', 'Une fourmi, une miette\npuis toute une route\nque nul n’a tracée'],
  ['ants', 'Les fourmis se croisent, se saluent, repartent. Le fruit avance miette par miette.'],
  ['anttrail', 'La première s’est perdue\nla centième va tout droit —\nmémoire de l’herbe'],
  ['anttrail', 'Une piste est née. Elle durera autant que le fruit.'],
  ['antrain', 'L’averse est passée\nla route des fourmis\nn’a jamais existé'],
  ['antrain', 'La pluie efface les pistes. Demain, il faudra tout retrouver.'],
  ['antcut', 'Un sabot sur la piste. Les fourmis hésitent, tournent, et recousent le chemin.'],
  ['antpic', 'Le pic à terre\nmille ouvrières s’affolent\nil n’en compte que trois'],
  ['antpic', 'Le pic vert a changé de menu : aujourd’hui, fourmis.'],
  ['anthog', 'Nuit de velours\nun petit museau goûte\nau seuil de la fourmilière'],
  ['antseed', 'Graine oubliée\nau seuil de la fourmilière\nune fleur se lève'],
  ['herdgo', 'Un mouton se lève\npuis deux, puis tout le troupeau —\nqui a décidé ?'],
  ['herdgo', 'Le troupeau change de pré. Aucun chef, juste une bonne idée qui passe de l’un à l’autre.'],
  ['alarm', 'Une oreille se dresse\nla peur court dans la laine\nplus vite que le loup'],
  ['alarm', 'Un seul a vu le loup. Tous s’enfuient.'],
  ['circle', 'Trois ombres dans l’herbe\nsans un mot, sans un signe\nle cercle se ferme'],
  ['circle', 'Les loups encerclent sans bruit. Personne ne commande.'],
  ['murm', 'Mille étourneaux\nune seule pensée\nqui change d’avis'],
  ['murm', 'La nuée se plie, se déplie : personne ne la dirige, tout le monde la suit.'],
  ['ffsync', 'Une luciole, puis deux\npuis le pré tout entier —\nqui a donné le signal ?'],
  ['ffsync', 'Les lucioles se sont mises d’accord. Elles s’allument et s’éteignent ensemble.'],
  ['flowers', 'Le pré a mis ses fleurs du dimanche.'],
  ['flowers', 'Pâquerettes, boutons d’or, coquelicots : le vent les compte, il se trompe toujours.'],
  ['flowers', 'Les fleurs se ferment pour la nuit, comme de petits poings.'],
  ['flowers', 'Le vent passe\nles coquelicots s’inclinent\npuis se relèvent'],
  ['flowers', 'Un papillon hésite\nentre deux fleurs —\nil choisit la troisième'],
  ['flowers', 'Pré du matin\nles fleurs ouvrent les yeux\nl’une après l’autre'],
  ['wind', 'La rafale traverse le pré\nune vague verte\nsans une goutte d’eau'],
  ['wind', 'Les arbres se penchent ensemble, comme pour se dire un secret.'],
  ['wind', 'Les feuilles s’envolent\nl’arbre les regarde partir\nsans les retenir'],
  ['gust', 'Une rafale : toutes les fleurs saluent en même temps.'],
  ['waves', 'La mer roule ses vagues jusqu’au sable, et repart les chercher.'],
  ['waves', 'L’écume au rivage\nla mer écrit une ligne\net l’efface aussitôt'],
  ['waves', 'Vague après vague\nla plage respire —\non respire avec elle'],
  ['sea', 'Le ressac murmure\ntoujours la même phrase\njamais pareille'],
  ['jelly', 'Des méduses s’allument dans la nuit, comme des lanternes oubliées.'],
  ['jelly', 'Méduse de lune\nelle danse sans musique\nsous la vague noire'],
  ['gold', 'L’heure dorée\nchaque brin d’herbe\na son auréole'],
  ['gold', 'La lumière se fait miel. Tout ralentit.'],
  ['gold', 'Poussière de soleil\nelle flotte, elle hésite —\nle soir peut attendre'],
  ['bluehour', 'L’heure bleue\nle monde retient son souffle\navant les étoiles'],
  ['bluehour', 'Entre le jour et la nuit, une heure entière couleur de rêve.'],
  ['nuit', 'Feux follets\nau bord du bois endormi —\nqui les a allumés ?'],
  ['duel', 'Deux cerfs croisent leurs bois. Le bruit roule jusqu’à la forêt.'],
  ['duel', 'Brame d’automne\ndeux couronnes s’entrechoquent\nles biches regardent'],
  ['duelEnd', 'Le vaincu s’éloigne au trot. Le vainqueur brame, la tête haute.'],
  ['duelEnd', 'Fin du combat\nle cerf lève la tête\net appelle la forêt'],
  ['lambplay', 'Deux agneaux jouent à chat autour de leur mère, qui fait semblant de ne rien voir.'],
  ['lambplay', 'Agneaux de printemps\nils sautent sans raison —\nc’est la raison'],
  ['honey', 'L’ours a trouvé du miel. Les abeilles ne sont pas d’accord.'],
  ['honey', 'Patte dans la ruche\nun nuage qui bourdonne —\nle miel vaut bien ça']
);
function z5Sim(dt) {
  for (const e of contemplation.walkers)
    if (e.youngT > 0 && !e.duel && (e.youngT -= dt) <= 0) {
      e.stag = 0;
      e.young = 0;
    }
  for (const b of betes.bears) if (b.honey && b.st !== 'scratch') b.honey = 0;
}
