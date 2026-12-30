/* ---------- La genèse, pas à pas : la planète se fabrique par petits morceaux, l'écran de chargement respire entre deux ---------- */
var rfGen, rfDu;
function* czGenese() {
  rfGen = 1;
  rfDu = 0;
  try {
    yield* czGenese0();
  } finally {
    rfGen = 0;
  }
}
function* czGenese0() {
  yield [0.04, 'Un peu d’argile, beaucoup de silence…'];
  resetWorld();
  lesBarrages.prog = 0;
  meVierge();
  /* le barrage et l'île de l'ancienne planète ne doivent rien changer à la nouvelle */

  yield [0.1, 'La roche monte, la pluie la sculpte…'];
  for (const k of mtBuildG()) yield [0.1 + 0.22 * k];
  yield [0.36, 'L’herbe pousse, les arbres prennent racine…'];
  newWorld();
  yield [0.52, 'Les bêtes sortent de leurs tanières…'];
  chargement.q = null;
  confortDeVue.preparer();
  contemplation.commencer();
  const L = chargement.q || [],
    M = [
      [0, 'Les abeilles et les fourmis se mettent au travail…'],
      [8, 'Les ruisseaux trouvent la mer…'],
      [13, 'Les oiseaux cherchent une branche…'],
      [16, 'Le récif ouvre ses fleurs…']
    ];
  for (let i = 0; i < L.length; i++) {
    const m = M.find(m => m[0] === i);
    yield [0.58 + (0.2 * i) / L.length, m && m[1]];
    L[i]();
  }
  rfGen = 0;
  if (rfDu) refresh();
  chargement.q = null;

  Regard.viser(betes.herds[0] ? betes.herds[0].c : UP);
  positionDeVue.th = positionDeVue.tth;
  positionDeVue.ph = positionDeVue.tph;
  positionDeVue.tth = null;
  positionDeVue.d = 22;
  if (!chargement.chaud) {
    chargement.chaud = 1;
    yield [0.8, 'La lumière se lève…'];
    for (const k of czLumiere()) yield [0.8 + 0.19 * k];
  }
}
/* chaque matière est préparée ici, plutôt qu'à la première apparition d'une bête, où l'image aurait hoqueté */
function* czLumiere() {
  const all = [],
    M = [];
  scene.traverse(o => {
    if (o === scene) return;
    all.push([o, o.visible, o.frustumCulled, o.count]);
    if (o.material) M.push(o);
  });
  yield* luDemande(M);
  const montre = v => {
      for (const [o] of all) o.visible = !o.material || v;
    },
    pas = 24;

  renderer.setScissor(0, 0, 1, 1);
  renderer.setScissorTest(true);
  try {
    for (let i = 0; i < M.length; i += pas) {
      montre(false);
      for (const o of M.slice(i, i + pas)) {
        o.visible = true;
        o.frustumCulled = false;
        /* un seul exemplaire suffit pour chauffer la matière */
        if (o.isInstancedMesh) o.count = Math.min(o.count, 1);
        let q = o.parent;
        while (q && q !== scene) {
          q.visible = true;
          q = q.parent;
        }
      }
      renderer.render(scene, camera);
      for (const [o, v, f, c] of all) {
        o.visible = v;
        o.frustumCulled = f;
        if (o.isInstancedMesh) o.count = c;
      }
      yield 0.7 + (0.3 * i) / M.length;
    }
  } finally {
    renderer.setScissorTest(false);
    for (const [o, v, f, c] of all) {
      o.visible = v;
      o.frustumCulled = f;
      if (o.isInstancedMesh) o.count = c;
    }
  }
}
const souffle = () =>
  new Promise(r => {
    let f = 0;
    const g = () => {
      if (!f) {
        f = 1;
        r();
      }
    };
    requestAnimationFrame(() => setTimeout(g));
    setTimeout(g, 160);
  });
function ldPas(k, t) {
  $('ldB').firstElementChild.style.transform = `scaleX(${Math.max(0.02, k)})`;
  $('ldB').setAttribute('aria-valuenow', Math.round(k * 100));
  if (t) chargement.txt = t;
  const n = performance.now();
  if (chargement.txt && n - (chargement.tn || 0) > 750) {
    $('ldT').textContent = chargement.txt;
    chargement.txt = '';
    chargement.tn = n;
  }
  for (const g of $('load').querySelectorAll('.k')) g.classList.toggle('on', k >= +g.dataset.k);
}
async function czCharge(apres) {
  if (chargement.on) return;
  uaStop();
  chargement.on = 1;
  const l = $('load');
  delete l.dataset.ok;
  l.hidden = false;
  l.classList.remove('fin');
  chargement.t0 = performance.now();
  try {
    let t = 0;
    ldPas(0.02, 'La planète se souvient…');
    await choixDuMode.commencer();
    await meLire();
    const Gn = czGenese();
    let pas = 0;
    contemplation.vc.set(0.36, 0.3, 0.88).normalize();
    faceAuCiel.copy(contemplation.vc);
    const suite = () => {
      memoireDePlanete.rnd = hasardSeme(memoireDePlanete.m.seed + pas++ * 7919);
      return memoireDePlanete.semer(() => Gn.next());
    };
    /* chaque étape a son propre tirage : un détail qui change à l'une ne déplace pas les suivantes */ for (
      let x = suite();
      !x.done;
      x = suite()
    ) {
      const [k, m] = x.value;
      ldPas(k, m);
      if (m || performance.now() - t > 110) {
        await souffle();
        t = performance.now();
      }
    }
    const P = Systeme.preparer();
    for (let x = P.next(); !x.done;) {
      memoireDePlanete.rnd = hasardSeme(memoireDePlanete.m.seed + pas++ * 7919);
      x = memoireDePlanete.semer(() => P.next());
      if (performance.now() - t > 110) {
        await souffle();
        t = performance.now();
      }
    }
    ldPas(1);
    /* rien ne commence dans le dos de qui n'a pas encore choisi */
    await choixDuMode.repondu;
    chargement.on = 0;
    apres();
    ldPas(1);
    chargement.ms = performance.now() - chargement.t0;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        l.dataset.ok = 1;
        l.classList.add('fin');
        setTimeout(() => {
          if (!chargement.on) l.hidden = true;
        }, 1200);
      })
    );
  } catch (err) {
    console.error(err);
    ldErr();
  }
}
muEcoute();
for (const k of ['keydown', 'keyup'])
  addEventListener(
    k,
    e => {
      if (chargement.on) e.stopImmediatePropagation();
    },
    true
  );
function czBoot() {
  czCharge(czOuvre);
}
function czOuvre() {
  {
    let q = null;
    for (let i = 0; i < 3000 && !q; i++) {
      const d = Sphere.lieuAuHasard();
      if (d.dot(directionDuSoleil) > 0.55 && Planete.altitude(d) > NIVEAU_DES_TERRES && !Planete.estPolaire(d)) q = d;
    }
    if (q) {
      Regard.viser(q);
      positionDeVue.th = positionDeVue.tth;
      positionDeVue.ph = positionDeVue.tph;
      positionDeVue.tth = null;
      positionDeVue.d = 34;
    }
  }
  play();
  arrivee.partir();
  contemplation.idle = 99;
  contemplation.camT = 2;
  relireLaBarre();
  if (!calmeDesMots.peu || !memoireDePlanete.m || memoireDePlanete.m.vis <= 1)
    Array.prototype.push.call(
      contemplation.noteQ,
      ...(matchMedia('(pointer:coarse)').matches
        ? ['Glissez pour voyager, pincez pour approcher', 'Touchez une bête, un arbre, l’eau : le monde répond']
        : ['Glissez pour voyager, molette pour approcher, clic droit pour tourner', 'Touchez le monde, il répond · Échap : pause'])
    );
  store.get('carnet').then(v => {
    contemplation.book = Object.assign(v || {}, contemplation.book);
  });
  store.get('czDay').then(v => {
    if (v) reglerLaDureeDuJour(v);
  });
  confortDeVue.initialiser();
  mesurerDEmblee();
}
$('czpRes').addEventListener('click', () => ouvrirLaPause(false));
$('czpBook').addEventListener('click', () => ouvrirLeCarnet(true));
$('czbX').addEventListener('click', () => ouvrirLeCarnet(false));
$('czpJou').addEventListener('click', () => memoireDePlanete.ouvrir(true));
$('czjX').addEventListener('click', () => memoireDePlanete.ouvrir(false));
$('czJou').addEventListener('click', e => {
  if (e.target.id === 'czJou') return memoireDePlanete.ouvrir(false);
  const b = e.target.closest('[data-i]');
  if (b) reconnaissanceAnimaux.ouvrir(+b.dataset.i);
});
$('czjR').addEventListener('click', () => {
  memoireDePlanete.neuf = 1;
  memoireDePlanete.retour = memoireDePlanete.avant;
  memoireDePlanete.ouvrir(false);
  $('czPanel').hidden = true;
  czCharge(() => {
    play();
    relireLaBarre();
  });
});
$('czpNew').addEventListener('click', () => {
  memoireDePlanete.neuf = 1;
  $('czPanel').hidden = true;
  czCharge(() => {
    play();
    relireLaBarre();
  });
});
const CZDAY = [2.5, 4, 8];
let czDayMin = 4;
function reglerLaDureeDuJour(m) {
  czDayMin = CZDAY.includes(m) ? m : 4;
  czDayK = DAY / (czDayMin * 60);
  $('czpDayV').textContent = `${String(czDayMin).replace('.', ',')} min`;
}
$('czpCy').addEventListener('click', () => {
  $('czPanel').hidden = true;
  relireLaBarre();
  eauDuMonde.deposer();
});
$('czpDg').addEventListener('click', () => eauDuMonde.montrer(!(eauDuMonde.show && !cercleDeVie.show)));
$('czpVg').addEventListener('click', () => cercleDeVie.montrer(!cercleDeVie.show));
$('czpMi').addEventListener('click', () => {
  $('czPanel').hidden = true;
  relireLaBarre();
  naissances.suivre();
});
$('czpVi').addEventListener('click', () => {
  $('czPanel').hidden = true;
  relireLaBarre();
  cercleDeVie.suivre();
});
$('cyX').addEventListener('click', () => eauDuMonde.montrer(false));
$('czDrop').addEventListener('click', () => {
  const p = eauDuMonde.cp;
  $('czDrop').hidden = true;
  if (p) eauDuMonde.deposer(p);
});
$('czpMt').addEventListener('click', () => {
  $('czPanel').hidden = true;
  relireLaBarre();
  mtBirth();
});
$('czpDay').addEventListener('click', () => {
  reglerLaDureeDuJour(CZDAY[(CZDAY.indexOf(czDayMin) + 1) % CZDAY.length]);
  store.set('czDay', czDayMin);
});
for (const id of ['czPanel', 'czBook'])
  $(id).addEventListener('click', e => {
    if (e.target.id === id) id === 'czBook' ? ouvrirLeCarnet(false) : ouvrirLaPause(false);
  });
addEventListener(
  'keydown',
  e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (douceurDuDoigt.fin) {
      e.preventDefault();
      e.stopImmediatePropagation();
      doReveil();
      return;
    }
    if (loupe.on && !albumDePhotos.on && $('czPanel').hidden && loupe.touche(e)) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!$('phO').hidden) fermerLaPhoto();
      else if (!$('phsG').hidden) $('phsG').hidden = true;
      else if (albumDePhotos.on) albumDePhotos.ouvrir(0);
      else if (!$('dsO').hidden) carnetDessine.ouvrir(false);
      else if (!$('hisP').hidden) fermerLHistoire();
      else if (!$('amC').hidden) ouvrirLAlmanach(false);
      else if (guideDiscret.on) guideDiscret.aller(0);
      else if (sonsDAmbiance.on) basculerPleinEcran();
      else if (!$('czVie').hidden) fermerUneVie();
      else if (!$('czJou').hidden) memoireDePlanete.ouvrir(false);
      else if (!$('czBook').hidden) ouvrirLeCarnet(false);
      else if (plongee.on && $('czPanel').hidden) plongee.sortir();
      else ouvrirLaPause($('czPanel').hidden);
      return;
    }
    if (!$('czPanel').hidden) return;
    if (e.key === ' ' && !e.target.closest('button')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      reglerLaVitessepgSim(enPause ? czMenuSpd || 1 : 0);
      relireLaBarre();
      return;
    }
    if (e.key === 'c' || e.key === 'C') {
      ouvrirLaPause(true);
      ouvrirLeCarnet(true);
    }
    if (e.key === 'f' || e.key === 'F') basculerPleinEcran();
    if (e.key === 'p' || e.key === 'P') albumDePhotos.on ? psClic() : albumDePhotos.ouvrir(1);
    reveillerLaVue();
    if (!clavierDeLaVue(e)) e.stopImmediatePropagation();
  },
  true
);
/* au clavier : les flèches tournent la planète, + et − rapprochent ou éloignent */
function clavierDeLaVue(e) {
  if (e.target.closest('input,textarea,select') || document.querySelector('.czov:not([hidden])')) return false;
  const pas = (0.07 * positionDeVue.d) / 26,
    sens = { ArrowLeft: [pas, 0], ArrowRight: [-pas, 0], ArrowUp: [0, pas], ArrowDown: [0, -pas] }[e.key];
  if (sens) {
    e.preventDefault();
    camRot(...sens);
  } else if (e.key === '+' || e.key === '=') confortDeVue.rapprocher(0.9);
  else if (e.key === '-') confortDeVue.rapprocher(1.1);
  else return pourTous.touche(e);
  return true;
}
function relireLaBarre() {
  $('czBal').setAttribute('aria-pressed', contemplation.balade);
  $('czPoe').setAttribute('aria-pressed', contemplation.poems);
  $('czpPo').setAttribute('aria-pressed', contemplation.poems);
  $('czpPoV').textContent = contemplation.poems ? 'oui' : 'non';
  DessinsDesBoutons.poser(
    'czSpd',
    enPause ? 'pause' : 'temps',
    enPause ? 'Le temps est arrêté' : `Vitesse du temps : ×${speed}`,
    enPause || speed === 1 ? '' : `×${speed}`
  );
  DessinsDesBoutons.poser('czSnd', ['fort', 'doux', 'muet'][sndMode], 'Son : ' + SND[sndMode]);
}
$('czBal').addEventListener('click', () => {
  contemplation.balade = !contemplation.balade;
  contemplation.idle = 99;
  relireLaBarre();
});
$('czPoe').addEventListener('click', () => {
  contemplation.poems = !contemplation.poems;
  if (!contemplation.poems) $('poem').classList.remove('on');
  else contemplation.poemT = 2;
  relireLaBarre();
});
$('czSpd').addEventListener('click', () => {
  const seq = [1, 2, 4, 0];
  const cur = enPause ? 0 : speed;
  reglerLaVitessepgSim(seq[(seq.indexOf(cur) + 1) % seq.length]);
  relireLaBarre();
});
$('czSnd').addEventListener('click', () => {
  audioInit();
  sndMode = (sndMode + 1) % 3;
  applySnd();
  relireLaBarre();
  muPret();
});
$('czMenu').addEventListener('click', () => ouvrirLaPause(true));
canvas.addEventListener('pointerdown', reveillerLaVue);
canvas.addEventListener('wheel', reveillerLaVue, { passive: true });
addEventListener('keydown', reveillerLaVue);
{
  let hideT = 0;
  const wake = () => {
    document.body.classList.remove('czquiet');
    clearTimeout(hideT);
    hideT = setTimeout(() => document.body.classList.add('czquiet'), 5500);
  };
  addEventListener('pointermove', wake);
  addEventListener('pointerdown', wake);
}
