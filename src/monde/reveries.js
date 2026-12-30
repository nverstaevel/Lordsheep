/* ================= Rêveries : les fleurs des prés, la houle, les rafales dans les branches, les méduses, la poussière de lumière, et de nouvelles rencontres ================= */
class Reveries {
  fl = [];
  duel = null;
  duelT = 50;
  jelly = [];
  motes = [];
  surfT = 4;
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
    fleurEnGraine.debuter();
    for (const f of this.fl) {
      if ((f.b < 0.04 && !(f.gr > 0)) || f.p.dot(vc) < cv || i >= FLN) continue;
      f.o += (jdOuvre(f) * (orages.ev && orages.ev.k === 'orage' && orages.vis > 0.3 ? 0.4 : 1) - f.o) * Math.min(1, rdt * 0.6);
      orages.vitesse(f.p, _v5);
      const ws = leVent,
        g = rafaleEn(f.p),
        sw = Math.sin(now * (1.8 + ws * 0.9) + f.ph - f.p.dot(WVD) * 22);
      const bend = f.lean + ChacunSaFleur.plier(f, rdt) + ws * 0.09 + sw * (0.05 + ws * 0.07) + g * 0.45,
        tige = Math.max(f.b, FleurEnGraine.tige(f)),
        sc = f.sc * Math.min(1, tige * 1.3);
      Dessin.repereEn(
        f.p,
        _v5,
        Planete.rayonDuSol(f.p) - 0.004,
        sc,
        bend,
        Math.sin(now * 1.3 + f.ph * 2) * 0.05 * ws,
        0,
        Math.min(1, tige * 1.2)
      );
      flStemM.setMatrixAt(i, _zM);
      const op = clamp(f.o, 0, 1),
        bl = clamp((f.b - 0.25) / 0.75, 0, 1),
        hs = bl * (0.35 + 0.65 * op),
        haut = 0.1 * Math.min(1, tige * 1.2);
      fleurEnGraine.dessinerUne(f, haut, bend, op, rdt, now);
      const js = jdSoleil(f, rdt);
      _zW
        .makeTranslation(0, haut, 0)
        .multiply(js)
        .multiply(_zR.makeRotationX(bend * 0.6 + (1 - op) * 0.3 + (f.gr > 0 && f.b > 0.04 ? 0.5 * (1 - bl) : 0)))
        .multiply(_m5.makeRotationY(f.ph))
        .multiply(_lm.makeScale(hs || 1e-4, (bl || 1e-4) * (1 + (1 - op) * 1.6), hs || 1e-4));
      flPetM.setMatrixAt(i, _zR.multiplyMatrices(_zM, _zW));
      flPetM.setColorAt(i, FleurEnGraine.fane(f));
      _zW
        .makeTranslation(0, haut, 0)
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
    cercleDeVie.contexte(C, vc);
    alliances.contexte(C, vc);
    recif.contexte(C, vc);
    ocean.contexte(C, vc);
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
    ruisseaux.signaler(L);
    reperesDesGensDeLEtang(L);
    cercleDeVie.signaler(L);
    alliances.signaler(L);
    recif.signaler(L);
    ocean.signaler(L);
    savaneEtLagune.signaler(L);
    naissances.signaler(L);
    reperesDesBetesDeNuit(L);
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
    ruisseaux.raconter(L);
    recitsDesGensDeLEtang(L);
    if (cercleDeVie.on) cercleDeVie.raconter(L);
    if (alliances.on) alliances.raconter(L);
    if (recif.on) recif.raconter(L);
    if (ocean.on) ocean.raconter(L);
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
