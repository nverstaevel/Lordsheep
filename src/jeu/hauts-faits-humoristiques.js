/* ---------- v31 : hauts faits humoristiques ---------- */
const ACH = [
  {
    k: 'debut',
    i: '✨',
    n: 'Imposition des sabots',
    d: 'Votre toute première bénédiction. Les moutons n’ont rien compris, mais ils ont aimé.',
    h: 'Bénissez. N’importe quoi.'
  },
  {
    k: 'oups',
    i: '😬',
    n: 'Oups.',
    d: 'Foudroyer l’un de vos propres fidèles. Les autres ne poseront plus de questions.',
    h: 'La foudre ne fait pas le tri.'
  },
  {
    k: 'prophete',
    i: '📢',
    n: 'Prophète de malheur',
    d: 'Foudroyer votre propre prophète. Il ne l’avait pas vu venir — pour un prophète, c’est gênant.',
    h: 'Même les élus ne sont pas à l’abri.'
  },
  {
    k: 'zeus',
    i: '⚡',
    n: 'Zeus sous caféine',
    d: 'Cinq éclairs en six secondes. Un dieu, ça se détend aussi.',
    h: 'Le doigt sur la gâchette…'
  },
  {
    k: 'matrix',
    i: '🕶️',
    n: 'Bullet time ovin',
    d: 'Foudroyer en plein ralenti divin. Les moutons ont vu l’éclair arriver. Très, très lentement.',
    h: 'Le temps ralentit, pas la colère.'
  },
  {
    k: 'faineant',
    i: '😴',
    n: 'Le septième jour',
    d: 'Ne rien faire pendant trois minutes. Le troupeau se débrouille… c’est presque vexant.',
    h: 'Parfois, le mieux est de ne rien faire.'
  },
  {
    k: 'meteo',
    i: '🌥️',
    n: 'Météorologue amateur',
    d: 'La foudre sur la mer fait bouillir l’eau : un nuage est né. Bac +0 en climatologie.',
    h: 'Et si l’éclair tombait dans l’eau ?'
  },
  {
    k: 'orage',
    i: '🌩️',
    n: 'Ça va chauffer',
    d: 'Foudroyer un nuage pour le transformer en orage. On ne réveille pas un cumulus qui dort.',
    h: 'Les nuages aussi ont mauvais caractère.'
  },
  {
    k: 'nuage',
    i: '🌧️',
    n: 'Crève-nuage',
    d: 'Bénir un nuage jusqu’à ce qu’il pleure de joie. Littéralement.',
    h: 'Un nuage, ça se cajole.'
  },
  {
    k: 'calme',
    i: '🌊',
    n: 'Mer d’huile',
    d: 'Bénir la mer : les flots se calment, on y nage sans boire la tasse. Les poissons sont vexés.',
    h: 'La mer aussi a besoin de douceur.'
  },
  {
    k: 'fonte',
    i: '☃️',
    n: 'Chauffage central',
    d: 'Bénir la neige : elle fond, un brin d’herbe en plein hiver. Le bonhomme de neige porte plainte.',
    h: 'L’hiver, la bonté réchauffe.'
  },
  {
    k: 'verre',
    i: '🫙',
    n: 'Souffleur de verre',
    d: 'Foudroyer le sable du désert : du verre ! Les cochons y voient déjà une véranda.',
    h: 'Le désert cache un secret brûlant.'
  },
  {
    k: 'oasis',
    i: '🌴',
    n: 'Ce n’est pas un mirage',
    d: 'Bénir le désert jusqu’à faire jaillir une oasis. Les dromadaires sont en retard.',
    h: 'Le désert a soif de bonté.'
  },
  {
    k: 'aurore',
    i: '🌌',
    n: 'Disco polaire',
    d: 'Bénir la banquise : aurore boréale. Ambiance boule à facettes sur la glace.',
    h: 'Que se passe-t-il quand on bénit le pôle ?'
  },
  {
    k: 'glace',
    i: '🧊',
    n: 'Pêche au trou',
    d: 'Fendre la banquise d’un éclair. Attention où vous mettez les sabots.',
    h: 'La glace, c’est fragile.'
  },
  {
    k: 'peche',
    i: '🎣',
    n: 'Pêche au gros',
    d: 'Un loup tombe à l’eau et boit la tasse. Pas de quoi en faire un plat.',
    h: 'Les loups nagent très mal.'
  },
  {
    k: 'pont',
    i: '🌉',
    n: 'Ponts et chaussées',
    d: 'Bénir la mer en hiver : un pont de glace. Les loups vous remercient chaleureusement.',
    h: 'L’eau aime le froid et la bonté.'
  },
  {
    k: 'source',
    i: '⛲',
    n: 'Château d’eau',
    d: 'Bénir un sommet : une source en jaillit. Eau minérale « Mont Bêê ».',
    h: 'Tout là-haut, sur la montagne…'
  },
  {
    k: 'eboul',
    i: '🪨',
    n: 'Bowling de montagne',
    d: 'Foudroyer un sommet : éboulement. Strike.',
    h: 'Les sommets n’aiment pas la foudre.'
  },
  {
    k: 'pyro',
    i: '🔥',
    n: 'Pyromane divin',
    d: 'Mettre le feu à un arbre d’un éclair. Les pompiers ne sont pas encore inventés.',
    h: 'Le bois, ça brûle.'
  },
  {
    k: 'pompier',
    i: '🧯',
    n: 'Pompier céleste',
    d: 'Éteindre un incendie d’une bénédiction. Après l’avoir allumé, peut-être ?',
    h: 'La bonté, c’est mouillé.'
  },
  {
    k: 'barbecue',
    i: '🍖',
    n: 'Barbecue géant',
    d: 'Un grand incendie ravage la planète. Quelqu’un a apporté les saucisses ?',
    h: 'Quand la Nature s’embrase…'
  },
  {
    k: 'splash',
    i: '🦫',
    n: 'Démolition contrôlée',
    d: 'Foudroyer le barrage des castors. SPLAAASH. Ils recommenceront, ils sont têtus.',
    h: 'Les castors construisent ; la foudre…'
  },
  {
    k: 'etang',
    i: '🏞️',
    n: 'Ingénieurs à dents',
    d: 'Les castors ont achevé leur barrage. Un étang ! Sans permis de construire.',
    h: 'Laissez travailler les castors.'
  },
  {
    k: 'croa',
    i: '🐦‍⬛',
    n: 'Merci qui ?',
    d: 'Bénir des corbeaux : ils sèment au lieu de piller. Le crime ne paie pas, la bonté si.',
    h: 'Les pillards ont peut-être juste faim.'
  },
  {
    k: 'croaaa',
    i: '🍗',
    n: 'Pluie de plumes',
    d: 'Foudroyer un corbeau. Les épouvantails sont au chômage technique.',
    h: 'Les pillards volent… bas.'
  },
  {
    k: 'bong',
    i: '🧱',
    n: 'Le loup avait raison',
    d: 'Foudroyer une maison de brique : BONG. Rien. La brique, c’est la vie.',
    h: 'Certaines maisons sont plus solides que d’autres.'
  },
  {
    k: 'souffle',
    i: '🌪️',
    n: 'Grand Méchant Dieu',
    d: 'Réduire une maison de paille en miettes. Même pas besoin de souffler.',
    h: 'La paille, ça ne tient pas.'
  },
  {
    k: 'queldieu',
    i: '🐷',
    n: 'Quel dieu ?',
    d: 'Foudroyer un petit cochon. Il ne croyait même pas en vous.',
    h: 'Les cochons ne prient pas. Ça se paie ?'
  },
  {
    k: 'groin',
    i: '💗',
    n: 'Groin de joie',
    d: 'Bénir un petit cochon. Il bâtit plus vite et n’ouvre plus à personne.',
    h: 'Les cochons aussi méritent un peu d’amour.'
  },
  {
    k: 'demasque',
    i: '👵',
    n: 'Quelles grandes dents vous avez',
    d: 'Démasquer « Mère-Grand » d’un éclair. C’était le loup, évidemment.',
    h: 'Mère-Grand a une voix bien grave…'
  },
  {
    k: 'benirMG',
    i: '🧶',
    n: 'Bénir Mère-Grand',
    d: 'Vous avez béni Mère-Grand. Avec tendresse. C’était le loup.',
    h: 'Les grands-mères méritent une bénédiction, non ?'
  },
  {
    k: 'bonchien',
    i: '🐶',
    n: 'Qui c’est le bon chien ?',
    d: 'Bénir un chien de berger. C’est lui. C’est lui le bon chien.',
    h: 'Un ancien loup a besoin d’amour.'
  },
  {
    k: 'chien',
    i: '🦴',
    n: 'Le meilleur ami du mouton',
    d: 'Apprivoiser un loup à force de bénédictions. Il garde désormais ceux qu’il mangeait.',
    h: 'Et si on bénissait le loup au lieu de le foudroyer ?'
  },
  {
    k: 'mauvais',
    i: '🙀',
    n: 'Mauvais chien !',
    d: 'Foudroyer un chien de berger. Même lui ne s’y attendait pas.',
    h: 'La fidélité a ses limites.'
  },
  {
    k: 'reflue',
    i: '🛟',
    n: 'Marée basse',
    d: 'Faire refluer un déluge à coups de bénédictions. Les moutons essorent leur laine.',
    h: 'Contre l’eau qui monte, il faut insister.'
  },
  {
    k: 'cupidon',
    i: '💘',
    n: 'Cupidon a des réflexes',
    d: 'La foudre épargne deux amoureux. L’amour est plus fort que vous.',
    h: 'L’amour protège-t-il de la foudre ?'
  },
  {
    k: 'romeo',
    i: '🌹',
    n: 'Ô Roméo',
    d: 'Foudroyer deux amoureux : amour interdit ! Ils se verront en cachette, évidemment.',
    h: 'Interdire, c’est encourager.'
  },
  {
    k: 'fugue',
    i: '🏃',
    n: 'Partis sans laisser d’adresse',
    d: 'Deux amoureux contrariés s’enfuient pour toujours. Bravo, belle-famille divine.',
    h: 'À force d’interdire…'
  },
  {
    k: 'happy',
    i: '💒',
    n: 'Feuilleton de l’été',
    d: 'Réconcilier deux amoureux maudits : fin heureuse et agneau à la clé. Rideau.',
    h: 'Après la foudre, la bénédiction ?'
  },
  {
    k: 'unis',
    i: '🤝',
    n: 'Diplomatie du cœur',
    d: 'Unir deux amoureux de villages rivaux. Plus efficace qu’un traité.',
    h: 'L’amour ignore les frontières.'
  },
  { k: 'jumeaux', i: '👯', n: 'Deux pour le prix d’un', d: 'Une naissance bénie… et des jumeaux !', h: 'Bénir l’amour, encore et encore.' },
  {
    k: 'louveteau',
    i: '🐺',
    n: 'Ça reste un bébé',
    d: 'Bénir un couple de loups : un louveteau. Il est mignon. Pour l’instant.',
    h: 'Les loups aussi tombent amoureux.'
  },
  {
    k: 'parfait',
    i: '🧬',
    n: 'Mouton génétiquement béni',
    d: 'Un mouton porte trois qualités. Sans OGM, juste de la prière.',
    h: 'Bénissez les naissances, génération après génération.'
  },
  {
    k: 'gen10',
    i: '🌳',
    n: 'Arbre généalogique',
    d: 'Dix générations de moutons. Les repas de famille deviennent compliqués.',
    h: 'Laissez-les se reproduire. Longtemps.'
  },
  {
    k: 'lapins',
    i: '🐇',
    n: 'Croissez et multipliez',
    d: 'Bénir cinq lapins d’un coup. Vous allez le regretter.',
    h: 'Les lapins adorent les bénédictions. Trop.'
  },
  {
    k: 'lapinocalypse',
    i: '🥕',
    n: 'Lapinocalypse',
    d: 'Les lapins pullulent. Il fallait peut-être laisser un loup ou deux.',
    h: 'Que se passe-t-il sans prédateurs ?'
  },
  {
    k: 'civet',
    i: '🍲',
    n: 'Civet divin',
    d: 'Foudroyer trois lapins d’un coup. Il ne manque que les carottes.',
    h: 'Un éclair dans un terrier…'
  },
  {
    k: 'desert',
    i: '🌵',
    n: 'Sahara ovin',
    d: 'Trop de bouches, trop peu d’herbe : le désert avance. Les cactus applaudissent.',
    h: 'Un pré n’est pas infini.'
  },
  {
    k: 'brrr',
    i: '🧣',
    n: 'Pull-over obligatoire',
    d: 'Un village gèle faute de bois. Ironique, pour des moutons.',
    h: 'L’hiver sans bois…'
  },
  {
    k: 'muet',
    i: '📵',
    n: 'Messagerie pleine',
    d: 'Décevoir trois prières. Votre répondeur divin est saturé.',
    h: 'Les prières ont une date limite.'
  },
  {
    k: 'naturaliste',
    i: '🔎',
    n: 'Naturaliste',
    d: 'Observer un mouton, un loup, un cochon, un corbeau, un castor et un lapin. David Attenbêêrough approuve.',
    h: 'Observez toutes les espèces de la planète.'
  }
];
const ACH_ONO = {
  'FSSSHHH !': ['meteo', 'bolt'],
  'GRRROOOOM !': ['orage', 'bolt'],
  'PLIC PLOC !': ['nuage', 'bless'],
  'CALME…': ['calme', 'bless'],
  'ÇA FOND !': ['fonte', 'bless'],
  'REFLUE !': ['reflue', 'bless'],
  'VITRIFIÉ !': ['verre', 'bolt'],
  'OASIS !': ['oasis', 'bless'],
  'AURORE BORÉALE !': ['aurore', 'bless'],
  'PONT DE GLACE !': ['pont', 'bless'],
  'SOURCE !': ['source', 'bless'],
  'ÉBOULEMENT !': ['eboul', 'bolt'],
  'AU FEU !': ['pyro', 'bolt'],
  'PSCHHH !': ['pompier', 'bless'],
  'SAUVÉS !': ['pompier', 'bless'],
  'GRAND INCENDIE !': ['barbecue'],
  'SPLAAASH !': ['splash', 'bolt'],
  'UN ÉTANG !': ['etang'],
  'CROA ? MERCI !': ['croa', 'bless'],
  'CROAAA !': ['croaaa', 'bolt'],
  'BONG !': ['bong', 'bolt'],
  'GROIN DE JOIE !': ['groin', 'bless'],
  'DÉMASQUÉ !': ['demasque', 'bolt'],
  '♥ OUAF !': ['bonchien', 'bless'],
  'OUAF ! OUAF !': ['chien'],
  'ÉPARGNÉS…': ['cupidon', 'bolt'],
  'AMOUR INTERDIT !': ['romeo', 'bolt'],
  'FIN HEUREUSE !': ['happy', 'bless'],
  'UNIS !': ['unis', 'bless'],
  'DES JUMEAUX !': ['jumeaux', 'bless'],
  'UN LOUVETEAU !': ['louveteau', 'bless'],
  'PULLULATION !': ['lapinocalypse'],
  'DÉSERT !': ['desert'],
  'BRRR !': ['brrr'],
  'GLOUB !': ['peche']
};
let achGot = {},
  achCtx = null,
  achQ = [],
  achShowing = false,
  achBolts = [],
  achLastG = null;
const achSeen = new Set();
const achLive = () => !cine && $('intro').hidden && mode !== 'cozy';
function ach(k) {
  if (achGot[k] || !achLive()) return false;
  const a = ACH.find(x => x.k === k);
  if (!a) return false;
  achGot[k] = Date.now();
  store.set('ach', achGot);
  achQ.push(a);
  achShow();
  renderAchBtn();
  if (!$('achP').hidden) renderAch();
  return true;
}
function achShow() {
  if (achShowing || !achQ.length) return;
  achShowing = true;
  const a = achQ.shift(),
    el = $('achT');
  setHTML(
    el,
    `<span class="e" aria-hidden="true">${a.i}</span><div><small>HAUT FAIT !</small><b>${esc(a.n)}</b><span>${esc(a.d)}</span></div>`
  );
  el.classList.add('on');
  uiSnd('div', 7);
  announce(`Haut fait : ${a.n}`);
  setTimeout(() => {
    el.classList.remove('on');
    setTimeout(() => {
      achShowing = false;
      achShow();
    }, 400);
  }, 4600);
}
function achOno(txt) {
  const e = ACH_ONO[txt];
  if (!e || achGot[e[0]]) return;
  if (e[1] && !(achCtx && achCtx.id === e[1] && performance.now() - achCtx.t < 3000)) return;
  ach(e[0]);
}
function achGesture(id) {
  const now = performance.now();
  achCtx = { id, t: now };
  achLastG = T;
  if (id === 'bolt') {
    achBolts.push(now);
    achBolts = achBolts.filter(t => now - t < 6000);
    if (achBolts.length >= 5) ach('zeus');
    if (slowmo && !autoSlow) ach('matrix');
  }
}
function achLook(e) {
  if (!e) return;
  const k = e.wolf
    ? 'loup'
    : e.dog
      ? 'chien'
      : e.house
        ? 'cochon'
        : corbeaux.includes(e)
          ? 'corbeau'
          : e.kind === 'beaver'
            ? 'castor'
            : e.kind === 'rabbit'
              ? 'lapin'
              : 'mouton';
  achSeen.add(k);
  if (['mouton', 'loup', 'cochon', 'corbeau', 'castor', 'lapin'].every(x => achSeen.has(x))) ach('naturaliste');
}
function achTick() {
  if (!achLive() || !commence || enPause) return;
  if (achLastG === null || T < achLastG) achLastG = T;
  else if (T - achLastG > 180) ach('faineant');
  if ((compteurs.genMax || 0) >= 10) ach('gen10');
  if ((compteurs.elopeN || 0) >= 1) ach('fugue');
  if ((compteurs.prayKo || 0) >= 3) ach('muet');
  if (!achGot.parfait && moutons.some(s => s.alive && s.tr && s.tr.filter(t => TGOOD.includes(t)).length >= 3)) ach('parfait');
  if (!achGot.lapinocalypse && lapins.filter(b => b.alive).length >= 60) ach('lapinocalypse');
}
function renderAchBtn() {
  const n = ACH.filter(a => achGot[a.k]).length;
  $('achBtn').textContent = `Hauts faits ${n}/${ACH.length}`;
}
function renderAch() {
  const n = ACH.filter(a => achGot[a.k]).length;
  $('achSub').textContent = `${n} sur ${ACH.length} découverts. Les verrouillés ne donnent qu’un indice : à vous d’expérimenter.`;
  $('achBar').firstChild.style.width = (n / ACH.length) * 100 + '%';
  const L = [...ACH].sort((a, b) => !!achGot[b.k] - !!achGot[a.k]);
  setHTML(
    $('achList'),
    L.map(a =>
      achGot[a.k]
        ? `<li><span class="e" aria-hidden="true">${a.i}</span><div><b>${esc(a.n)}</b><small>${esc(a.d)}</small></div></li>`
        : `<li class="lk"><span class="e" aria-hidden="true">${a.i}</span><div><b>???</b><small>Indice : ${esc(a.h)}</small></div></li>`
    ).join('')
  );
}
const toggleAch = on => {
  $('achP').hidden = !on;
  if (on) {
    toggleJrn(false);
    renderAch();
  }
};

function preach(pr) {
  const top = [...pr.Q]
    .map((v, i) => [i, v])
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .slice(0, 3)
    .filter(x => Math.abs(x[1]) > 0.2);
  if (!top.length) return;
  let n = 0;
  for (const o of moutons)
    if (o.alive && o !== pr && o.col === pr.col && o.p.dot(pr.p) > Math.cos(0.3)) {
      n++;
      for (const [i] of top) o.Q[i] += 0.2 * (pr.Q[i] - o.Q[i]);
      o.chg = { i: top[0][0], d: pr.Q[top[0][0]], t: T };
    }
  if (n) onomatopee('ÉCOUTEZ-MOI !', pr.p, '#ffe9a0', 0.9);
}
