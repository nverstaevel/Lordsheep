const BOOKK = Object.fromEntries(BOOK.map(b => [b[0], b]));
CZ.book = {}; CZ.bookC = {}; CZ.noteQ = []; CZ.noteQ.push = clmPush; CZ.noteT = 0;
function czSee(k) {
  if (!isCozy() || !BOOKK[k] || CZ.book[k]) return; CZ.book[k] = Date.now(); store.set('carnet', CZ.book); ME.page(BOOKK[k][2]);
  CLM.page(BOOKK[k][2]);
}
function czBookTick(C) {
  for (const k of ['sheep', 'wolf', 'rabbit', 'deer', 'fox', 'bear', 'camel', 'peng', 'frog', 'duck', 'swan', 'whale', 'dolph', 'birds', 'owl', 'bat', 'crow', 'beaver', 'eagle', 'heron', 'squirrel', 'hog', 'boar', 'woodpecker', 'otter', 'lizard', 'vole', 'bf', 'bee', 'ff', 'bio', 'fog', 'rainbow', 'saumon', 'truite', 'martin', 'ibex', 'vautour', 'gypaete', 'bousier', 'necro', 'merle', 'ver', 'pissenlit', 'ronce', 'geai', 'lynx', 'marmotte', 'blaireau', 'coucou', 'tortue', 'crabe', 'coccinelle', 'puceron', 'corail', 'clown', 'labre', 'perroquet', 'merou', 'gobie', 'pagure', 'manta', 'requin', 'orque', 'thon', 'barracuda', 'poulpe', 'anguille', 'langouste', 'laminaire', 'fumeur', 'eleph', 'gardeboeuf', 'drongo', 'cobra', 'flamant', 'fou', 'monarque', 'araignee', 'escargot', 'chenille', 'lucane', 'verluisant', 'belledenuit', 'sphinx', 'grandpaon', 'crapaud', 'rondsorciere'])
    if (C[k]) { if ((CZ.bookC[k] = (CZ.bookC[k] || 0) + 1) >= 3) czSee(k); } else CZ.bookC[k] = 0;
  if (C.aurora > .45 && CZ.vc.y < 0) czSee('aurora'); czSee(['spring', 'summer', 'autumn', 'winter'][ECO.si]);
}
function czNotes(rdt) {
  const el = $('czNote'); if ((CZ.noteT -= rdt) > 0) { if (CZ.noteT < .9) el.classList.remove('on'); return; }
  if (!CZ.noteQ.length || !started) return; el.textContent = CZ.noteQ.shift(); el.classList.add('on'); CZ.noteT = Math.max(4.5, el.textContent.length / 13);
}
function czBookOpen(on) {
  $('czBook').hidden = !on; if (!on) { $('czpBook').focus(); return; } CLM.lu(); $('czpN').textContent = cnRenc();
  const n = BOOK.filter(b => CZ.book[b[0]]).length; $('czbN').textContent = n ? '' : 'Regardez la planète. Ce que vous verrez viendra se ranger ici.';
  $('czbV').innerHTML = VG.carte(); VG.survoler();
  CHA.carnet(); $('czbX').focus();
}
let czMenuSpd = 1;
function czPanel(on) {
  if (on) { if (!$('czPanel').hidden) return; THO.ranger(); czMenuSpd = paused ? 0 : speed; setSpeed(0); $('czpN').textContent = CLM.nv ? `${CLM.nv} nouvelle${CLM.nv > 1 ? 's' : ''}` : cnRenc(); $('czpSc').textContent = UASC[ECO.si]; $('czPanel').hidden = false; $('czpRes').focus(); }
  else { $('czPanel').hidden = true; $('czBook').hidden = $('czJou').hidden = $('czVie').hidden = true; setSpeed(czMenuSpd); }
  czBarSync();
}
