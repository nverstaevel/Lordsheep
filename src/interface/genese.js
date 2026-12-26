/* ---------- La genèse, pas à pas : la planète se fabrique par petits morceaux, l'écran de chargement respire entre deux ---------- */
var rfGen, rfDu;
function* czGenese() { rfGen = 1; rfDu = 0; try { yield* czGenese0(); } finally { rfGen = 0; } }
function* czGenese0() {
  yield [.04, 'Un peu d’argile, beaucoup de silence…'];
  resetWorld(); BEAV.prog = 0; meVierge(); /* le barrage et l'île de l'ancienne planète ne doivent rien changer à la nouvelle */ mode = 'cozy'; $('end').hidden = true; setColMin(true);
  yield [.1, 'La roche monte, la pluie la sculpte…'];
  for (const k of mtBuildG()) yield [.1 + .22 * k];
  yield [.36, 'L’herbe pousse, les arbres prennent racine…'];
  newWorld({ cols: 0, dens: 0, sheep: 0 });
  yield [.52, 'Les bêtes sortent de leurs tanières…'];
  LOAD.q = null; cfPrepare(); CZ.commencer();
  const L = LOAD.q || [], M = [[0, 'Les abeilles et les fourmis se mettent au travail…'], [8, 'Les ruisseaux trouvent la mer…'], [13, 'Les oiseaux cherchent une branche…'], [16, 'Le récif ouvre ses fleurs…']];
  for (let i = 0; i < L.length; i++) { const m = M.find(m => m[0] === i); yield [.58 + .2 * i / L.length, m && m[1]]; L[i](); }
  rfGen = 0; if (rfDu) refresh();
  LOAD.q = null; colonyTick && traditions(); Regard.viser(Z2.herds[0] ? Z2.herds[0].c : UP); camS.th = camS.tth; camS.ph = camS.tph; camS.tth = null; camS.d = 22;
  if (!LOAD.chaud) { LOAD.chaud = 1; yield [.8, 'La lumière se lève…']; for (const k of czLumiere()) yield [.8 + .19 * k]; }
}
/* chaque matière est préparée ici, plutôt qu'à la première apparition d'une bête, où l'image aurait hoqueté */
function* czLumiere() {
  const all = [], M = []; scene.traverse(o => { if (o === scene) return; all.push([o, o.visible, o.frustumCulled]); if (o.material) M.push(o); });
  yield* luDemande(M);
  const montre = v => { for (const [o] of all) o.visible = !o.material || v; }, pas = 24; let e = null;
  renderer.setScissor(0, 0, 1, 1); renderer.setScissorTest(true);
  try { for (let i = 0; i < M.length; i += pas) { montre(false); for (const o of M.slice(i, i + pas)) { o.visible = true; o.frustumCulled = false; let q = o.parent; while (q && q !== scene) { q.visible = true; q = q.parent; } } renderer.render(scene, cam); for (const [o, v, f] of all) { o.visible = v; o.frustumCulled = f; } yield .7 + .3 * i / M.length; } }
  finally { renderer.setScissorTest(false); for (const [o, v, f] of all) { o.visible = v; o.frustumCulled = f; } }
}
const souffle = () => new Promise(r => { let f = 0; const g = () => { if (!f) { f = 1; r(); } }; requestAnimationFrame(() => setTimeout(g)); setTimeout(g, 160); });
function ldPas(k, t) { $('ldB').firstElementChild.style.transform = `scaleX(${Math.max(.02, k)})`; $('ldB').setAttribute('aria-valuenow', Math.round(k * 100)); if (t) LOAD.txt = t; const n = performance.now(); if (LOAD.txt && n - (LOAD.tn || 0) > 750) { $('ldT').textContent = LOAD.txt; LOAD.txt = ''; LOAD.tn = n; } for (const g of $('load').querySelectorAll('.k')) g.classList.toggle('on', k >= +g.dataset.k); }
async function czCharge(apres) {
  if (LOAD.on) return; uaStop(); LOAD.on = 1; const l = $('load'); delete l.dataset.ok; l.hidden = false; l.classList.remove('fin'); LOAD.t0 = performance.now();
  try {
    let t = 0; ldPas(.02, 'La planète se souvient…'); await meLire(); const Gn = czGenese(); let pas = 0; CZ.vc.set(.36, .3, .88).normalize(); CF.copy(CZ.vc); const suite = () => { ME.rnd = meGraine(ME.m.seed + pas++ * 7919); return ME.semer(() => Gn.next()); }; /* chaque étape a son propre tirage : un détail qui change à l'une ne déplace pas les suivantes */ for (let x = suite(); !x.done; x = suite()) { const [k, m] = x.value; ldPas(k, m); if (m || performance.now() - t > 110) { await souffle(); t = performance.now(); } }
    LOAD.on = 0; apres(); ldPas(1); LOAD.ms = performance.now() - LOAD.t0;
    requestAnimationFrame(() => requestAnimationFrame(() => { l.dataset.ok = 1; l.classList.add('fin'); setTimeout(() => { if (!LOAD.on) l.hidden = true; }, 1200); }));
  } catch (err) { console.error(err); ldErr(); }
}
muEcoute();
for (const k of ['keydown', 'keyup']) addEventListener(k, e => { if (LOAD.on) e.stopImmediatePropagation(); }, true);
function czBoot() { $('intro').hidden = true; czCharge(czOuvre); }
function czOuvre() {
  { let q = null; for (let i = 0; i < 3000 && !q; i++) { const d = Sphere.lieuAuHasard(); if (d.dot(sunDir) > .55 && Planete.altitude(d) > LAND && !Planete.estPolaire(d)) q = d; } if (q) { Regard.viser(q); camS.th = camS.tth; camS.ph = camS.tph; camS.tth = null; camS.d = 34; } } play(); OUV.partir(); CZ.idle = 99; CZ.camT = 2; czBarSync();
  if (!CLM.peu || !ME.m || ME.m.vis <= 1) Array.prototype.push.call(CZ.noteQ, ...(matchMedia('(pointer:coarse)').matches ? ['Glissez pour voyager, pincez pour approcher', 'Touchez une bête, un arbre, l’eau : le monde répond'] : ['Glissez pour voyager, molette pour approcher, clic droit pour tourner', 'Touchez le monde, il répond · Échap : pause']));
  store.get('carnet').then(v => { CZ.book = Object.assign(v || {}, CZ.book); }); store.get('czDay').then(v => { if (v) czSetDay(v); }); cfInit();
}
$('czpRes').addEventListener('click', () => czPanel(false));
$('czpBook').addEventListener('click', () => czBookOpen(true));
$('czbX').addEventListener('click', () => czBookOpen(false));
$('czpJou').addEventListener('click', () => ME.ouvrir(true)); $('czjX').addEventListener('click', () => ME.ouvrir(false)); $('czJou').addEventListener('click', e => { if (e.target.id === 'czJou') return ME.ouvrir(false); const b = e.target.closest('[data-i]'); if (b) VL.ouvrir(+b.dataset.i); });
$('czjR').addEventListener('click', () => { ME.neuf = 1; ME.retour = ME.avant; ME.ouvrir(false); $('czPanel').hidden = true; czCharge(() => { play(); czBarSync(); }); });
$('czpNew').addEventListener('click', () => { ME.neuf = 1; $('czPanel').hidden = true; czCharge(() => { play(); czBarSync(); }); });
const CZDAY = [2.5, 4, 8]; let czDayMin = 4;
function czSetDay(m) { czDayMin = CZDAY.includes(m) ? m : 4; czDayK = DAY / (czDayMin * 60); $('czpDayV').textContent = `${String(czDayMin).replace('.', ',')} min`; }
$('czpCy').addEventListener('click', () => { $('czPanel').hidden = true; czBarSync(); CY.deposer(); });
$('czpDg').addEventListener('click', () => CY.montrer(!(CY.show && !CE.show)));
$('czpVg').addEventListener('click', () => ceShow(!CE.show)); $('czpMi').addEventListener('click', () => { $('czPanel').hidden = true; czBarSync(); VJ.suivre(); }); $('czpVi').addEventListener('click', () => { $('czPanel').hidden = true; czBarSync(); ceSuivre(); });
$('cyX').addEventListener('click', () => CY.montrer(false)); $('czDrop').addEventListener('click', () => { const p = CY.cp; $('czDrop').hidden = true; if (p) CY.deposer(p); });
$('czpMt').addEventListener('click', () => { $('czPanel').hidden = true; czBarSync(); mtBirth(); });
$('czpDay').addEventListener('click', () => { czSetDay(CZDAY[(CZDAY.indexOf(czDayMin) + 1) % CZDAY.length]); store.set('czDay', czDayMin); });
for (const id of ['czPanel', 'czBook']) $(id).addEventListener('click', e => { if (e.target.id === id) id === 'czBook' ? czBookOpen(false) : czPanel(false); });
addEventListener('keydown', e => {
  if (PAGE !== 'cozy' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (DO.fin) { e.preventDefault(); e.stopImmediatePropagation(); doReveil(); return; }
  if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (!$('phO').hidden) phFerme(); else if (!$('phsG').hidden) $('phsG').hidden = true; else if (PHS.on) PHS.ouvrir(0); else if (!$('dsO').hidden) DSN.ouvrir(false); else if (!$('hisP').hidden) hiFerme(); else if (!$('amC').hidden) amOuvre(false); else if (GU.on) GU.aller(0); else if (FS.on) fsVa(); else if (!$('czVie').hidden) vlFerme(); else if (!$('czJou').hidden) ME.ouvrir(false); else if (!$('czBook').hidden) czBookOpen(false); else if (DV.on && $('czPanel').hidden) dvOut(); else czPanel($('czPanel').hidden); return; }
  if (!$('czPanel').hidden) return;
  if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); e.stopImmediatePropagation(); setSpeed(paused ? (czMenuSpd || 1) : 0); czBarSync(); return; }
  if (e.key === 'c' || e.key === 'C') { czPanel(true); czBookOpen(true); }
  if (e.key === 'f' || e.key === 'F') fsVa(); if (e.key === 'p' || e.key === 'P') PHS.on ? psClic() : PHS.ouvrir(1);
  czPoke(); if (!/^Arrow|^[-+=]$/.test(e.key)) e.stopImmediatePropagation();
}, true);
function czBarSync() { $('czBal').setAttribute('aria-pressed', CZ.balade); $('czPoe').setAttribute('aria-pressed', CZ.poems); $('czpPo').setAttribute('aria-pressed', CZ.poems); $('czpPoV').textContent = CZ.poems ? 'oui' : 'non'; $('czSpd').innerHTML = '<span class="lng">Temps </span>' + (paused ? '⏸' : `×${speed}`); $('czSnd').innerHTML = '<span class="lng">Son : ' + SND[sndMode] + '</span><span class="sht">' + ['🔊', '🔉', '🔇'][sndMode] + '</span>'; $('czSnd').setAttribute('aria-label', 'Son : ' + SND[sndMode]); }
$('czBal').addEventListener('click', () => { CZ.balade = !CZ.balade; CZ.idle = 99; czBarSync(); });
$('czPoe').addEventListener('click', () => { CZ.poems = !CZ.poems; if (!CZ.poems) $('poem').classList.remove('on'); else CZ.poemT = 2; czBarSync(); });
$('czSpd').addEventListener('click', () => { const seq = [1, 2, 4, 0]; const cur = paused ? 0 : speed; setSpeed(seq[(seq.indexOf(cur) + 1) % seq.length]); czBarSync(); });
$('czSnd').addEventListener('click', () => { audioInit(); sndMode = (sndMode + 1) % 3; applySnd(); czBarSync(); muPret(); });
$('czMenu').addEventListener('click', () => PAGE === 'cozy' ? czPanel(true) : openMenu());
canvas.addEventListener('pointerdown', czPoke); canvas.addEventListener('wheel', czPoke, { passive: true }); addEventListener('keydown', czPoke);
{ let hideT = 0; const wake = () => { document.body.classList.remove('czquiet'); clearTimeout(hideT); hideT = setTimeout(() => document.body.classList.add('czquiet'), 5500); }; addEventListener('pointermove', wake); addEventListener('pointerdown', wake); }

