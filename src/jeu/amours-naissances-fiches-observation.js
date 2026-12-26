/* ---------- v29 : amours et naissances ; fiches d'observation des animaux ---------- */
const CROWN = [
  'Croassine',
  'Plume-Noire',
  'Bec-d’Or',
  'Grappille',
  'Noiraude',
  'Picorette',
  'Malandrin',
  'Charbonnette',
  'Gros-Bec',
  'Fripouille'
];
const BEAVN = ['Ronge-Bouleau', 'Queue-Plate', 'Dent-Dure', 'Copeline', 'Brindille', 'Grignotin'];
const RABN = [
  'Pompon',
  'Grignote',
  'Trottinette',
  'Câlin',
  'Moustache',
  'Noisette',
  'Gambette',
  'Flocon',
  'Pâquerette',
  'Carotte',
  'Frimousse',
  'Bouton'
];
const nameFor = (L, id) => L[id % L.length] + (id % (L.length * 2) >= L.length ? ' ' + ((Math.floor(id / L.length) % 9) + 2) : '');

const ownerOf = s => (s.wolf ? { ui: '#8a8f98', name: tanieres[s.den] ? 'Tanière ' + tanieres[s.den].name : 'la meute' } : colonies[s.col]);
function canLove(s) {
  return s.alive && !s.love && !(s.grief > 0) && s.age > 25 && s.grow >= 1 && s.hunger < 0.8 && !(s.exile > 0) && !s.prophet;
}
function pairUp(a, b) {
  a.love = b;
  b.love = a;
  a.frus = b.frus = 0;
  a.elope = b.elope = 0;
  a.date = b.date = 0;
  a.heartT = rnd(0, 1);
  b.heartT = 9;
}
function loveTick1() {
  const sc = moutons.filter(s => s.love).length / 2;
  if (sc < Math.max(1, moutons.length * 0.12) && Math.random() < 0.25) {
    const a = pick(moutons.filter(canLove));
    const b = a && Sphere.plusProche(moutons, a.p, 0.1, o => o !== a && canLove(o) && (o.col === a.col || Math.random() < 0.2));
    if (b) {
      pairUp(a, b);
      onomatopee('♥', a.p, '#ff5d8f', 1.2);
      if (a.col !== b.col)
        ecrireAuJournal(
          `Amour impossible : ${a.name} de ${colonies[a.col].name} et ${b.name} de ${colonies[b.col].name} s’aiment ! Seule une bénédiction peut les unir.`,
          colonies[a.col]
        );
      else ecrireAuJournal(`${a.name} et ${b.name} sont amoureux ♥ — bénissez-les : un agneau`, colonies[a.col]);
    }
  }
  const wl = loups.filter(w => !w.gone),
    wc = wl.filter(w => w.love).length / 2;
  if (wc < 1 + wl.length / 8 && Math.random() < 0.1) {
    const ok = w => !w.gone && !w.love && !(w.grief > 0) && !(w.tame > 0.3) && !(w.disg > 0) && !w.horde;
    const a = pick(wl.filter(ok)),
      b = a && Sphere.plusProche(loups, a.p, 0.14, o => o !== a && ok(o) && o.den === a.den);
    if (b) {
      pairUp(a, b);
      onomatopee('♥', a.p, '#ff8fa8', 1.1);
      ecrireAuJournal(`Les loups ${a.name} et ${b.name} s’aiment : bientôt des louveteaux… à moins que vous ne vous en mêliez`, {
        ui: '#8a8f98'
      });
    }
  }
  for (const s of [...moutons, ...loups]) {
    if (s.elope > 0 && s.love && (s.elope -= 1) <= 0 && s.id < s.love.id) {
      const o = s.love;
      for (const x of [s, o]) {
        x.elope = 0;
        fxPuff(x.p, '#ffb8cf');
        if (x.wolf) x.gone = true;
        else x.alive = false;
      }
      compteurs.elopeN = (compteurs.elopeN || 0) + 1;
      ecrireAuJournal(
        `${s.name} et ${o.name} sont partis vivre leur amour loin ${s.wolf ? 'de la meute' : 'du troupeau'}. On ne les reverra plus.`,
        ownerOf(s)
      );
    }
  }
  for (const s of [...moutons, ...loups]) {
    if (s.grief > 0) s.grief--;
    if (s.love && !Animal.estMort(s) && Animal.estMort(s.love)) {
      const was = s.love;
      s.love = null;
      s.frus = 0;
      s.elope = 0;
      s.date = 0;
      s.grief = 45;
      onomatopee('💔', s.p, '#9a6fb0', 1.1);
      ecrireAuJournal(`${s.name} pleure ${was.name}…`, ownerOf(s));
    }
  }
}
function elopeTarget(s) {
  const home = s.wolf ? (tanieres[s.den] || tanieres[0]).p : colonies[s.col].p,
    dir = tangentTo(home, s.p);
  const tg = home.clone().multiplyScalar(Math.cos(0.75)).addScaledVector(dir, Math.sin(0.75)).normalize();
  return Sphere.autourDe(tg, 0.2, q => Planete.estTerre(q) && !Planete.estPolaire(q), 30) || tg;
}
function loveMove(s, dt) {
  const o = s.love;
  if (s.elope > 0) {
    s.job = 5;
    s.hunger = Math.min(s.hunger, s.wolf ? 1.2 : 0.8);
    Animal.marcherVers(s, s.elTg, s.wolf ? 0.055 : 0.05, dt, Planete.estTerre);
    return true;
  }
  if (s.date > 0) {
    s.date -= dt;
    s.job = 5;
    if (s.p.dot(o.p) < Math.cos(0.022)) Animal.marcherVers(s, o.p, s.wolf ? 0.05 : 0.045, dt, Planete.estTerre);
    return true;
  }
  const calm = s.wolf ? !(s.hunger > 1.4) : !(stateOf(s) & 2);
  if (calm && s.id < o.id && Math.random() < dt * (s.frus ? 1 / 22 : 1 / 80) && s.p.dot(o.p) > Math.cos(0.5)) {
    s.date = o.date = s.frus ? 10 : 6;
    if (s.frus) onomatopeeLegere('EN CACHETTE…', s.p, '#b07ad8', 2.2);
  }
  return false;
}
function loveBless(p, cr) {
  const seen = new Set();
  for (const s of [...moutons, ...loups]) {
    if (!s.love || Animal.estMort(s) || seen.has(s)) continue;
    const o = s.love;
    if (Animal.estMort(o) || !(s.p.dot(p) > cr || o.p.dot(p) > cr)) continue;
    seen.add(s);
    seen.add(o);
    const happy = s.elope > 0 || o.elope > 0 || s.frus > 0;
    s.elope = o.elope = 0;
    s.frus = o.frus = 0;
    s.date = o.date = 0;
    compteurs.loveBless = (compteurs.loveBless || 0) + 1;
    if (s.wolf) {
      const d = tanieres[s.den];
      if (!d || loups.length >= MAXW) {
        ecrireAuJournal(`${s.name} et ${o.name} sont bénis, mais la meute est déjà trop nombreuse`, ownerOf(s));
        continue;
      }
      const cub = makeWolf(d, Sphere.decaler(s.p, 0.012, rnd(0, TAU), new V3()));
      cub.hunger = 0.3;
      cub.tame = 0.3;
      onomatopee('UN LOUVETEAU !', s.p, '#ffb8cf', 1.2);
      ecrireAuJournal(
        `Béni, le couple ${s.name} et ${o.name} met au monde ${cub.name}. Un loup de plus… mais celui-là vous doit la vie (déjà un peu apprivoisé).`,
        ownerOf(s)
      );
      continue;
    }
    if (o.col !== s.col) {
      compteurs.unions = (compteurs.unions || 0) + 1;
      const c0 = colonies[s.col];
      ecrireAuJournal(
        `Votre bénédiction unit ${s.name} et ${o.name} : ${o.name} quitte ${colonies[o.col].name} pour rejoindre ${c0.name} par amour !`,
        c0
      );
      o.col = s.col;
      onomatopee('UNIS !', o.p, '#ff8fb0', 1.2);
    }
    const c = colonies[s.col];
    if (c.pop >= capOf(c) || moutons.length >= MAXS) {
      onomatopee('♥', s.p, '#ff5d8f', 1);
      ecrireAuJournal(`${s.name} et ${o.name} voudraient un agneau, mais la bergerie de ${c.name} est pleine`, c);
      continue;
    }
    if (s.cd > 0 && !happy) {
      onomatopee('PATIENCE ♥', s.p, '#ff8fb0', 1);
      ecrireAuJournal(`${s.name} et ${o.name} viennent d’avoir un petit : encore ${Math.ceil(s.cd)} s`, c);
      continue;
    }
    birth(s, o, c, true);
    onomatopee('UN AGNEAU BÉNI !', s.p, '#ffb8cf', 1.2);
    compteurs.loveBirth = (compteurs.loveBirth || 0) + 1;
    if (Math.random() < 0.2 && c.pop + 1 < capOf(c)) {
      birth(s, o, c, true);
      setTimeout(() => onomatopee('DES JUMEAUX !', s.p, '#ffb8cf', 1.2), 400);
    }
    if (happy) {
      setTimeout(() => onomatopee('FIN HEUREUSE !', s.p, '#ffb8cf', 1.3), 700);
      ecrireAuJournal(`Fin heureuse : ${s.name} et ${o.name} sont réconciliés avec le troupeau, et un agneau est né`, c);
    }
  }
}
function lovePunish(p, cr) {
  const seen = new Set(),
    spare = new Set();
  for (const s of [...moutons, ...loups]) {
    if (!s.love || Animal.estMort(s) || seen.has(s)) continue;
    const o = s.love;
    if (Animal.estMort(o) || !(s.p.dot(p) > cr || o.p.dot(p) > cr)) continue;
    seen.add(s);
    seen.add(o);
    if (s.elope > 0) continue;
    if (s.p.dot(p) > Math.cos(0.06) || o.p.dot(p) > Math.cos(0.06)) {
      if (!s.wolf) {
        spare.add(s);
        spare.add(o);
      }
    }
    s.frus = o.frus = Math.max(s.frus || 0, o.frus || 0) + 1;
    s.date = o.date = 0;
    compteurs.lovePunish = (compteurs.lovePunish || 0) + 1;
    const own = ownerOf(s);
    if (s.frus === 1) {
      onomatopee('AMOUR INTERDIT !', s.p, '#b07ad8', 1.2);
      ecrireAuJournal(
        `Amour interdit : ${s.name} et ${o.name} n’auront pas de petit… mais ils se retrouvent en cachette au lieu de ${s.wolf ? 'chasser' : 'travailler'}. Punis encore, ils fugueront.`,
        own
      );
      if (!s.wolf) natAdd('col', 0.02);
    } else {
      s.elTg = o.elTg = elopeTarget(s);
      s.elope = o.elope = 50;
      onomatopee('ILS S’ENFUIENT !', s.p, '#ff5d8f', 1.4);
      announce(`${s.name} et ${o.name} s’enfuient ensemble !`);
      ecrireAuJournal(
        `Tels Roméo et Juliette, ${s.name} et ${o.name} s’enfuient ensemble loin ${s.wolf ? 'de la meute' : 'du troupeau'} ! Bénissez-les avant qu’ils disparaissent pour les ramener.`,
        own
      );
      if (!s.wolf) natAdd('col', 0.04);
    }
  }
  if (spare.size) setTimeout(() => onomatopee('ÉPARGNÉS…', p, '#d9c4ff', 1), 300);
  return spare;
}
function loveFx(rdt) {
  for (const s of [...moutons, ...loups]) {
    if (s.grief > 0 && Math.random() < rdt * 0.35) onomatopeeLegere('💧', s.vp || s.p, '#7fb8ff', 3);
    const o = s.love;
    if (!o || Animal.estMort(s) || Animal.estMort(o) || s.id > o.id) continue;
    if ((s.heartT = (s.heartT || 0) - rdt) > 0) continue;
    const near = s.p.dot(o.p) > Math.cos(0.12);
    s.heartT = s.elope > 0 ? 1.4 : s.frus ? 3.2 : near ? (s.date > 0 ? 1.1 : 2.6) : 5;
    const at = near ? s.p.clone().add(o.p).normalize() : s.p;
    onomatopeeLegere(s.frus && !(s.elope > 0) ? '💔' : '♥', at, s.frus && !(s.elope > 0) ? '#9a6fb0' : '#ff4f86', 2.4);
  }
}
const loveTxt = s =>
  s.elope > 0 && s.love
    ? `<p class="tip">♥ En fugue avec <b>${esc(s.love.name)}</b> : bénissez-les pour les ramener (${Math.ceil(s.elope)} s)</p>`
    : s.love
      ? `<p class="tip">${s.frus ? '💔 Amour interdit avec' : '♥ Amoureux de'} <b>${esc(s.love.name)}</b>${!s.wolf && s.love.col !== s.col ? ` (de ${esc(colonies[s.love.col].name)})` : ''} · ${s.frus ? 'punir encore : ils fuguent · bénir : réconciliés' : s.wolf ? 'bénir : un louveteau · punir : amour interdit' : 'bénir : un agneau · punir : amour interdit'}</p>`
      : s.grief > 0
        ? `<p class="tip">💧 En deuil (${Math.ceil(s.grief)} s)</p>`
        : '';
/* Fiches d'observation : cochons, corbeaux, castors, lapins */
function animalDoing(e) {
  if (e.house) {
    const h = e.house;
    return e.in
      ? e.in === h
        ? 'à l’abri dans sa maison'
        : `réfugié chez ${PIGN[e.in.t]}`
      : e.job === 4
        ? 'fuit le loup !'
        : e.market
          ? e.job === 10
            ? `vend ses pommes à ${e.market.name}`
            : `va vendre ses pommes à ${e.market.name}`
          : e.job === 9
            ? 'bâtit sa maison'
            : e.moving
              ? 'se promène'
              : 'flâne près de sa maison';
  }
  if (e.kind === 'crow') {
    const f = e.food;
    return e.st === 'peck' && f
      ? f.t
        ? 'se gave de fruits'
        : f.c
          ? `pille le champ de ${f.c.name}`
          : f.v
            ? `picore le foin de ${f.v.name}`
            : 'picore le blé sauvage'
      : e.st === 'fly'
        ? e.scare > 0
          ? 'fuit, terrifié'
          : f
            ? f.t
              ? 'vole vers un arbre en fruits'
              : f.c
                ? `vole vers le champ de ${f.c.name}`
                : f.v
                  ? `vole vers la bergerie de ${f.v.name}`
                  : 'vole vers le blé sauvage'
            : 'vole vers son arbre'
        : 'perché dans son arbre';
  }
  if (e.kind === 'beaver')
    return (
      ['se repose près de la hutte', 'va ronger un arbre', 'ronge un arbre', 'rapporte une branche au barrage', 'fuit et se cache'][e.st] ||
      'nage'
    );
  if (e.kind === 'rabbit')
    return e.job === 4
      ? 'détale devant un prédateur !'
      : e.job === 1
        ? 'broute'
        : e.job === 6
          ? 'se repose'
          : e.moving
            ? 'gambade'
            : 'renifle les alentours';
  return '';
}
function animalInsp(e) {
  const meter = (l, cls, v) =>
    `<div class="meter"><span>${l}</span><div class="bar ${cls}"><i style="width:${clamp(v, 0, 1) * 100}%"></i></div></div>`;
  let sub,
    want,
    meters = '',
    bless,
    bolt;
  if (e.house) {
    const h = e.house,
      P = PIGT[e.t],
      need = pigNeed(e);
    sub = `Cochon · maison en ${P.n}${h.ruin ? ' (en ruine)' : ''} · ${e.trades || 0} échange${(e.trades || 0) > 1 ? 's' : ''}`;
    want =
      h.prog < 1
        ? `Finir sa maison : il lui faut <b>${RESL[P.need]}</b> (en stock : ${Math.floor(e.stock[P.need] || 0)}). Il l’échange contre des pommes au bord des villages.`
        : P.hp < 99 && h.hp < P.hp
          ? `Réparer sa maison : il lui faut <b>${RESL[P.need]}</b>.`
          : `Sa maison est finie : il échange son surplus contre <b>${RESL[need]}</b>.`;
    if (e.market)
      want += ` En ce moment, il propose des pommes à ${esc(e.market.name)} contre <b>${RESL[pigWantFrom(e.market, e) || need]}</b>.`;
    if (e.wary > 0) want += ' Béni récemment : il n’ouvrira à personne.';
    meters = meter('Maison', 'st', h.prog) + (P.hp < 99 ? meter('Solidité', 'hp', h.hp / P.hp) : '');
    bless = 'le rassure : sa maison avance, il n’ouvre plus aux inconnus (Mère-Grand comprise).';
    bolt = e.t === 'brique' ? 'le foudroie ; la brique, elle, résiste.' : 'le foudroie, ou démolit sa maison.';
  } else if (e.kind === 'crow') {
    sub = `Corbeau · niche dans un arbre`;
    want =
      e.fed > 0
        ? `Béni : rassasié encore ${Math.ceil(e.fed)} s, il sème des graines au lieu de piller.`
        : e.scare > 0
          ? `Terrifié : il ne revient pas avant ${Math.ceil(e.scare)} s.`
          : e.hunger > 0.5
            ? 'A faim : il cherche des fruits, un champ semé, du blé sauvage ou le foin en trop d’une bergerie.'
            : 'Repu : il se repose et croasse.';
    meters = meter('Faim', 'hu', e.hunger);
    bless = 'le rassasie 60 s : il sème herbe et arbrisseaux. Bénir un arbre l’attire (fruits).';
    bolt = 'le tue à l’impact, effraie les autres 40 s.';
  } else if (e.kind === 'beaver') {
    const S = lesBarrages;
    sub = `Castor · hutte au bord de l’eau`;
    want =
      S.flee > 0
        ? 'Se cacher : son barrage vient d’être brisé.'
        : S.done
          ? 'Entretenir l’étang : il ronge un arbre de temps en temps.'
          : `Finir le barrage (${Math.round(S.prog * 100)} %) : il ronge les arbres autour de la hutte.`;
    if (S.boost > 0) want += ` Béni : il travaille deux fois plus vite (${Math.ceil(S.boost)} s).`;
    meters = meter('Barrage', 'st', S.prog);
    bless = 'bâtit deux fois plus vite 60 s. Bénir un arbre le protège de ses dents.';
    bolt = 'le tue. Punir le barrage le brise (bois flotté pour le village voisin).';
  } else {
    sub = `Lapin · ${Math.floor(e.age)} s`;
    want =
      e.job === 4
        ? 'Fuir : un loup ou un chien est tout près.'
        : e.hunger > 0.35
          ? 'De l’herbe fraîche — un pré fleuri l’attire de loin.'
          : e.fert > 0
            ? `Béni : il fait des petits (${Math.ceil(e.fert)} s).`
            : 'Rien : il digère au soleil.';
    meters = meter('Faim', 'hu', e.hunger / 1.6) + meter('Âge', 'st', e.age / e.life);
    bless = 'le rend fertile (attention à la pullulation, jauge Vie). Bénir un pré attire les lapins.';
    bolt = 'le tue.';
  }
  return `<h2>${esc(e.name || '')}</h2><div class="doing">${esc(animalDoing(e))}</div><p class="sub">${sub}</p>
    <h3>Ce qu’il veut</h3><p class="sub">${want}</p>${meters}
    <h3>Votre influence</h3><p class="tip">${svg('t_bless')}<span>Bénir : ${bless}</span></p><p class="tip">${svg('t_bolt')}<span>Punir : ${bolt}</span></p>
    <div class="row"><button id="fol" class="btn${follow ? ' on' : ''}">${follow ? 'Caméra liée' : 'Suivre'}</button><button id="cls" class="btn">Fermer</button></div>`;
}
const lookables = () => [...moutons, ...loups, ...chiens, ...cochons.filter(pg => pg.alive && !pg.in), ...corbeaux, ...castors, ...lapins];
const lookLine = tg =>
  tg.kind || tg.house
    ? animalDoing(tg)
    : tg.dog
      ? 'chien de berger, ' + tg.state
      : tg.wolf
        ? (WJOB[tg.job || 0] ? WJOB[tg.job].l + ', ' : '') + WACTS[tg.act]
        : NOW[tg.act];
