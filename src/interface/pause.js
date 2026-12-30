const PAGES_DU_CARNET = Object.fromEntries(BOOK.map(b => [b[0], b]));
contemplation.book = {};
contemplation.bookC = {};
contemplation.noteQ = [];
contemplation.noteQ.push = clmPush;
contemplation.noteT = 0;

function czBookTick(C) {
  for (const k of [
    'sheep',
    'wolf',
    'rabbit',
    'deer',
    'fox',
    'bear',
    'camel',
    'peng',
    'frog',
    'duck',
    'swan',
    'whale',
    'dolph',
    'birds',
    'owl',
    'bat',
    'crow',
    'beaver',
    'eagle',
    'heron',
    'squirrel',
    'hog',
    'boar',
    'woodpecker',
    'otter',
    'lizard',
    'vole',
    'bf',
    'bee',
    'ff',
    'bio',
    'fog',
    'rainbow',
    'saumon',
    'truite',
    'martin',
    'ibex',
    'vautour',
    'gypaete',
    'bousier',
    'necro',
    'merle',
    'ver',
    'pissenlit',
    'ronce',
    'geai',
    'lynx',
    'marmotte',
    'blaireau',
    'coucou',
    'tortue',
    'crabe',
    'coccinelle',
    'puceron',
    'corail',
    'clown',
    'labre',
    'perroquet',
    'merou',
    'gobie',
    'pagure',
    'manta',
    'requin',
    'orque',
    'thon',
    'barracuda',
    'poulpe',
    'anguille',
    'langouste',
    'laminaire',
    'fumeur',
    'eleph',
    'gardeboeuf',
    'drongo',
    'cobra',
    'flamant',
    'fou',
    'monarque',
    'araignee',
    'escargot',
    'chenille',
    'lucane',
    'verluisant',
    'belledenuit',
    'sphinx',
    'grandpaon',
    'crapaud',
    'rondsorciere'
  ])
    if (C[k]) {
      if ((contemplation.bookC[k] = (contemplation.bookC[k] || 0) + 1) >= 3) Carnet.inscrire(k);
    } else contemplation.bookC[k] = 0;
  if (C.aurora > 0.45 && contemplation.vc.y < 0) Carnet.inscrire('aurora');
  Carnet.inscrire(['spring', 'summer', 'autumn', 'winter'][ecosysteme.si]);
}
function czNotes(rdt) {
  const el = $('czNote');
  if ((contemplation.noteT -= rdt) > 0) {
    if (contemplation.noteT < 0.9) el.classList.remove('on');
    return;
  }
  if (!contemplation.noteQ.length || !commence) return;
  const mot = contemplation.noteQ.shift();
  if (!modeEnfants.convient(mot)) return;
  el.textContent = insecable(mot);
  el.classList.add('on');
  contemplation.noteT = Math.max(4.5, el.textContent.length / 13);
}
function ouvrirLeCarnet(on) {
  $('czBook').hidden = !on;
  if (!on) {
    $('czpBook').focus();
    return;
  }
  calmeDesMots.lu();
  $('czpN').textContent = cnRenc();
  const n = BOOK.filter(b => contemplation.book[b[0]]).length;
  $('czbN').textContent = n ? '' : 'Regardez la planète. Ce que vous verrez viendra se ranger ici.';
  $('czbV').innerHTML = vieDesPlantes.carte();
  vieDesPlantes.survoler();
  betesAuCalme.carnet();
  $('czbX').focus();
}
let czMenuSpd = 1;
function ouvrirLaPause(on) {
  if (on) {
    if (!$('czPanel').hidden) return;
    confortDuPouce.ranger();
    czMenuSpd = enPause ? 0 : speed;
    reglerLaVitessepgSim(0);
    $('czpN').textContent = calmeDesMots.nv ? `${calmeDesMots.nv} nouvelle${calmeDesMots.nv > 1 ? 's' : ''}` : cnRenc();
    $('czpSc').textContent = UASC[ecosysteme.si];
    $('czPanel').hidden = false;
    $('czpRes').focus();
  } else {
    $('czPanel').hidden = true;
    $('czBook').hidden = $('czJou').hidden = $('czVie').hidden = true;
    reglerLaVitessepgSim(czMenuSpd);
  }
  relireLaBarre();
}
