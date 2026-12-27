/**
 * L'essentiel en trois minutes : une seule page ouverte, une question par épreuve, et une réponse par oui ou non.
 * Chaque épreuve rend la liste de ce qui ne va pas ; une liste vide veut dire que tout va bien.
 */
const EPREUVES = {
  'la planète est au complet'() {
    const manque = [];
    for (const [nom, combien] of [
      ['arbres', 60],
      ['rochers', 20],
      ['herbes', 20],
      ['betes.flock', 5],
      ['ruisseaux.R', 2]
    ])
      if (__ev(nom).length < combien) manque.push(`${nom} : ${__ev(nom).length}`);
    for (const pays of ['jungle', 'bushAustralien', 'toundra', 'savane']) if (!__ev(pays).on) manque.push(pays);
    return manque;
  },

  'une année passe partout sans valeur folle'() {
    const fous = new Set(),
      an = __ev('CLK');
    __ev('arrivee').finir();
    for (let i = 0; i < 24; i++) {
      __aller(__lieu(i, 24), i % 3 ? 14 : 30);
      __ev(`(heureDuMonde = ${an + i * 12})`);
      __vivre(8);
      for (const e of [...__ev('betes').flock, ...__ev('contemplation').walkers, ...__ev('betes').wolves])
        if (!isFinite(e.p.x + e.p.y + e.p.z) || Math.abs(e.p.length() - 1) > 0.05) fous.add('place de ' + (e.kind || 'mouton'));
    }
    if (!isFinite(__ev('camera').position.length())) fous.add('caméra');
    return [...fous];
  },

  'chaque chose touchée se raconte'() {
    const defauts = new Set(),
      vus = new Set();
    for (let i = 0; i < 30; i++) {
      __aller(__lieu(i, 30), 14);
      __vivre(3);
      for (const o of __ev('contemplation').lookAll()) {
        vus.add(o.k);
        if (!o.p || !isFinite(o.p.x)) defauts.add(o.k + ' : sans place');
        if (typeof o.t !== 'string' || !o.t || /undefined|NaN|null|\[object/.test(o.t)) defauts.add(o.k + ' : ' + o.t);
      }
    }
    if (vus.size < 40) defauts.add('seulement ' + vus.size + ' sortes de choses');
    return [...defauts];
  },

  'tous les temps du ciel se dessinent'() {
    const defauts = [];
    let i = 3;
    for (const temps of __ev('Object.keys(MTOE)')) {
      window.__temps = temps;
      __aller(__lieu(i++, 14), 14);
      __ev('orages.ev = null');
      __ev('mtoPart(__temps, contemplation.vc)');
      __vivre(16);
    }
    if (!__ev('averses').every(a => isFinite(a.p.x))) defauts.push('un nuage est perdu');
    return defauts;
  },

  'la caméra part et se pose sans dépasser'() {
    const defauts = [],
      face = __ev('CF'),
      vue = __ev('camS'),
      but = face.clone().set(face.y, -face.x, face.z * 0.6).normalize();
    __ev('contemplation').balade = false;
    __ev('CF7').zd = null;
    vue.d = 14;
    __ev('Regard').viser(but);
    let avant = face.angleTo(but);
    const depart = avant;
    for (let i = 0; i < 240; i++) {
      __ev('updCam')(1 / 30);
      const a = face.angleTo(but);
      if (i === 0 && depart - a > depart * 0.02) defauts.push('départ brusque');
      if (a > avant + 0.003) defauts.push('recule à ' + i);
      avant = a;
    }
    if (avant > 0.02) defauts.push('n’arrive pas : ' + avant.toFixed(3));
    return defauts.slice(0, 4);
  },

  'les parts du monde se préparent chacune à leur tour'() {
    const manque = [];
    /* tout le monde a demandé sa place en même temps, et le monde a déjà vécu : chacun doit l'avoir eue */
    __vivre(400);
    for (const [nom, champ] of [
      ['vieuxSentiers', 'S'],
      ['bergesQuiAvancent', 'V'],
      ['lisieresQuiBougent', 'F'],
      ['roncesEtHaies', 'L']
    ])
      if (!__ev(nom)[champ]) manque.push(nom + ' attend encore');
    return manque;
  },

  'les sentiers et les virages restent au sec'() {
    const defauts = [],
      Planete = __ev('Planete');
    for (const s of __ev('vieuxSentiers').S) if (s.L.some(p => Planete.altitude(p) < 0)) defauts.push('un sentier dans la mer');
    /* un lac peut avoir monté depuis : la lisière a cinq secondes pour s'en aller */
    __ev('lisieresQuiBougent').F[0]?.A.push({ p: __ev('ruisseaux').P[0].p.clone() });
    __vivre(120);
    for (const f of __ev('lisieresQuiBougent').F)
      if ([...f.A, ...f.D].some(o => !Planete.convientALHerbe(o.p))) defauts.push('une lisière hors de l’herbe');
    return defauts;
  },

  'un lieu se souvient, et un trait passe de mère en fille'() {
    const defauts = [],
      m = __ev('memoireDePlanete').m,
      souvenirs = __ev('myosotis'),
      Robes = __ev('RobesDeFamille');
    let p = null;
    for (let i = 0; i < 200 && !p; i++) if (__ev('Planete').convientAuxFleurs(__lieu(i, 200))) p = __lieu(i, 200);
    const avant = souvenirs.st.nes;
    souvenirs.retenir('duel', p);
    souvenirs.retenir('duel', p);
    /* un vrai duel a pu laisser le sien avant nous : l'important est qu'il n'y en ait jamais deux */
    if (souvenirs.st.nes > avant + 1) defauts.push('deux souvenirs au même endroit');
    const mere = m.A[0],
      filles = Array.from({ length: 60 }, (_, i) => ({ id: 90000 + i, me: mere.id })),
      pareilles = filles.filter(f => Robes.deLignee(f) === Robes.deLignee(mere)).length;
    if (pareilles < 25) defauts.push('seulement ' + pareilles + ' filles sur 60 ressemblent à leur mère');
    return defauts;
  },

  'cent ans tiennent dans la mémoire'() {
    const memoire = __ev('memoireDePlanete'),
      garde = memoire.m,
      defauts = [];
    memoire.m = JSON.parse(JSON.stringify(garde));
    for (let i = 0; i < 100; i++) memoire.passerAnnee(1);
    const taille = JSON.stringify(memoire.m).length,
      ages = __ev('agesDeLaPlanete').lister(memoire.m);
    if (taille > 120000) defauts.push(Math.round(taille / 1000) + ' ko');
    if (!ages.length || ages.some(a => !a.t || !a.d)) defauts.push('un âge sans nom');
    if (/undefined|NaN/.test(__ev('agesDeLaPlanete').enHtml())) defauts.push('le carnet bafouille');
    memoire.m = garde;
    return defauts;
  },

  'on peut tout faire au clavier'() {
    const defauts = [],
      face = __ev('faceAuCiel').clone(),
      frappe = key => document.getElementById('c').dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    __ev('czPanel(false)');
    frappe('ArrowLeft');
    if (face.angleTo(__ev('faceAuCiel')) < 0.001) defauts.push('les flèches ne tournent pas');
    frappe('v');
    if (!document.getElementById('ptsDit').textContent) defauts.push('V ne montre personne');
    const pourTous = __ev('pourTous');
    for (const choix of ['oui', 'non']) {
      pourTous.choisir('net', choix);
      pourTous.choisir('doux', choix);
      if (document.body.classList.contains('net') !== (choix === 'oui') || pourTous.mouvementsDoux() !== (choix === 'oui')) defauts.push('réglage ' + choix);
    }
    return defauts;
  },

  'les boutons répondent'() {
    const defauts = [];
    document.getElementById('czBar').style.visibility = '';
    document.getElementById('czMenu').click();
    if (document.getElementById('czPanel').hidden) defauts.push('le menu ne s’ouvre pas');
    for (const id of ['czpTxt', 'czpQ']) document.getElementById(id).click();
    __ev('czPanel(false)');
    return defauts;
  },

  /* sur un téléphone qui peine, la vie et les gestes alternent : le jour doit avancer aussi vite, et la caméra à chaque image */
  'la cadence alternée ne ralentit ni le jour ni la caméra'() {
    const defauts = [],
      F = __ev('fluidite'),
      A = __ev('cadenceAlternee'),
      CZ = __ev('contemplation'),
      decider = A.decider,
      jour = alterne => {
        A.decider = () => alterne;
        const h = __ev('heureDuMonde');
        for (let i = 0; i < 120; i++) __frame(1 / 60);
        return __ev('heureDuMonde') - h;
      };
    __ev('Regard.suivre')(null);
    /* l'allure du jour change un peu avec l'heure : on compare à la moyenne d'avant et d'après */
    const avantJour = jour(false),
      moitie = jour(true),
      plein = (avantJour + jour(false)) / 2;
    if (Math.abs(plein - moitie) > plein * 0.03) defauts.push(`jour ${plein.toFixed(3)} puis ${moitie.toFixed(3)}`);
    const ici = __ev('faceAuCiel'),
      avant = ici.clone();
    let immobile = 0;
    for (let i = 0; i < 60; i++) {
      __ev('confortDeVue').vx = 0.2;
      CZ.idle = 0;
      __frame(1 / 60);
      if (ici.distanceTo(avant) < 1e-7) immobile++;
      avant.copy(ici);
    }
    __ev('confortDeVue').vx = 0;
    A.decider = decider;
    if (immobile > 1) defauts.push(`caméra immobile ${immobile} images sur 60`);
    if (F.jm === undefined) defauts.push('plus de mesure du calcul');
    return defauts;
  }
};

require('../navigateur')({ dir: process.env.PAGES, vp: { width: 390, height: 700 } }).then(async h => {
  await h.ev(() => {
    window.requestAnimationFrame = () => 0;
    document.getElementById('load').hidden = true;
    const gl = __ev('renderer').getContext();
    for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) gl[n] = () => {};
    const V3 = __ev('V3');
    /* le lieu i d'une spirale régulière de n lieux */
    window.__lieu = (i, n) => {
      const y = 1 - (2 * (i + 0.5)) / n,
        r = Math.sqrt(1 - y * y);
      return new V3(r * Math.cos(i * 2.4), y, r * Math.sin(i * 2.4));
    };
    window.__aller = (p, d) => {
      const nord = __ev('CN');
      __ev('CF').copy(p);
      nord.addScaledVector(p, -p.dot(nord));
      if (nord.lengthSq() < 1e-6) nord.set(p.y, -p.x, 0);
      nord.normalize();
      __ev('camToAngles')();
      __ev('camS').d = d;
      __ev('CZ').vc.copy(p);
    };
    window.__vivre = n => {
      for (let i = 0; i < n; i++) {
        __lordsheep.sim(0.05);
        __frame(0.05);
      }
    };
  });
  for (const [nom, epreuve] of Object.entries(EPREUVES)) {
    const t = Date.now(),
      mal = await h.p
        .evaluate(source => Object.values(new Function(`return { ${source} }`)())[0](), epreuve.toString())
        .catch(e => [e.message.split('\n')[0]]);
    console.log(mal.length ? 'KO' : 'oui', nom, `(${((Date.now() - t) / 1000).toFixed(0)} s)`, mal.slice(0, 8).join(' | '));
  }
  await h.end();
});
