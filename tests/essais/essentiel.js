/**
 * L'essentiel en deux minutes : une seule page ouverte, une question par épreuve, et une réponse par oui ou non.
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

  'les boutons répondent'() {
    const defauts = [];
    document.getElementById('czBar').style.visibility = '';
    document.getElementById('czMenu').click();
    if (document.getElementById('czPanel').hidden) defauts.push('le menu ne s’ouvre pas');
    for (const id of ['czpTxt', 'czpQ']) document.getElementById(id).click();
    __ev('czPanel(false)');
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
