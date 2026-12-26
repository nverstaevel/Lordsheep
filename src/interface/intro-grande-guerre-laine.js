/* ---------- Intro : la Grande Guerre de la Laine, filmée avec le moteur du jeu ---------- */
const cv = new V3(),
  cu = new V3(),
  ca = new V3(),
  cb = new V3();
const cineSheep = () => {
  const c = colonies[0];
  let b = null,
    bd = -2;
  for (const s of moutons)
    if (s.alive && s.col === 0) {
      const d = s.p.dot(c.p) - (s.hunger > 2 ? 1 : 0);
      if (d > bd) {
        bd = d;
        b = s;
      }
    }
  return b;
};
const cineWolf = () => {
  const c = colonies[0];
  let b = null,
    bd = -2;
  for (const w of loups)
    if (!w.gone) {
      const d = w.p.dot(c.p);
      if (d > bd) {
        bd = d;
        b = w;
      }
    }
  return b;
};
const CINE = [
  {
    d: 6.5,
    th: 'calm',
    txt: 'Il était une fois une petite planète ronde, verte et… <b>laineuse</b>.',
    shot: { tg: () => colonies[0].p, r: 40, tilt: 0.05, orb: 0.12 }
  },
  {
    d: 8,
    th: 'calm',
    txt: "Là vivaient les moutons. Ils broutaient. Puis ils broutaient encore. C'était, en gros, <b>tout leur programme</b>.",
    shot: { tg: () => (cineSheep() || colonies[0]).p, follow: 1, r: 13.4, tilt: 0.62, orb: 0.12 },
    on() {
      const c = colonies[0];
      for (const s of moutons) {
        s.hunger = Math.max(s.hunger, 0.7);
      }
      for (let i = 0; i < 6; i++) {
        const q = Sphere.autourDe(c.p, 0.2, Planete.convientALHerbe, 20);
        if (q) teintesDeNuit.herbe(q, 1);
      }
    }
  },
  {
    d: 7.5,
    th: 'danger',
    txt: "Un beau matin arrivèrent les loups. Eux aussi aimaient brouter… <b>mais pas de l'herbe</b>.",
    shot: { tg: () => (cineWolf() || colonies[0]).p, follow: 1, r: 13.6, tilt: 0.6, orb: -0.1 },
    on() {
      const c = colonies[0],
        d = tanieres[0];
      for (let i = 0; i < 3; i++) {
        const q =
          Sphere.autourDe(Sphere.decaler(c.p, 0.3, 1.3 + i * 0.35, new V3()), 0.05, Planete.estTerre, 30) ||
          Sphere.decaler(c.p, 0.3, i, new V3());
        const w = makeWolf(d, q);
        w.hunger = 2.2;
        w.cd = 0;
      }
      const w = cineWolf();
      if (w) onomatopee('GRRR !', w.p, '#ff8a6a', 1.2);
    }
  },
  {
    d: 8.5,
    th: 'danger',
    txt: "Ce fut la <b>Grande Guerre de la Laine</b>. Score provisoire : Loups 37, Moutons 0. Les moutons contestent l'arbitrage.",
    shot: { tg: () => colonies[0].p, r: 17.5, tilt: 0.75, orb: 0.22 },
    on() {
      for (const w of loups) w.hunger = Math.max(w.hunger, 2);
    },
    at: [
      [
        2.5,
        () => {
          const s = cineSheep();
          if (s) onomatopee('BÊÊÊ !', s.p, '#ffffff', 1.1);
        }
      ],
      [
        5,
        () => {
          const w = cineWolf();
          if (w) onomatopee('CROC !', w.p, '#ff8a6a', 1.2);
        }
      ]
    ]
  },
  {
    d: 8,
    th: 'sad',
    txt: 'Désespérés, les moutons prièrent. Très fort. En bêlant. <i>(Ce qui ressemble beaucoup à leurs autres activités.)</i>',
    shot: { tg: () => colonies[0].p, r: 14.6, tilt: 0.78, orb: 0.16 },
    on() {
      const c = colonies[0];
      for (const w of loups) {
        w.flee = 6;
        w.hunger = 0.3;
      }
      forcePrayer(c);
    },
    at: [
      [
        2.2,
        () => {
          const s = cineSheep();
          if (s) onomatopee('PITIÉ !', s.p, '#ffffff', 1);
        }
      ],
      [
        4.5,
        () => {
          for (const s of moutons.slice(0, 3)) if (s.alive) onomatopee('BÊÊ…', s.p, '#ffffff', 0.8);
        }
      ]
    ]
  },
  {
    d: 7,
    th: 'calm',
    txt: "Et là-haut, quelqu'un les entendit. Ce quelqu'un… <b>c'est VOUS</b>.",
    shot: { tg: () => colonies[0].p, r: 31, tilt: 0.12, orb: 0.05, k: 0.9 },
    at: [
      [
        1.6,
        () => {
          fxBeam(colonies[0].p);
          onomatopee('TADAAA !', colonies[0].p, '#ffd23f', 1.6);
        }
      ]
    ]
  },
  {
    d: 8,
    th: 'calm',
    txt: 'Petit souci : un dieu ne parle pas mouton. Vous pouvez seulement <b>BÉNIR</b> ce qui vous plaît…',
    shot: { tg: () => (cineSheep() || colonies[0]).p, r: 15, tilt: 0.6, orb: 0.1 },
    thought: 1,
    at: [
      [
        1.8,
        () => {
          const s = cineSheep();
          if (s) {
            foi = 100;
            applyPow('bless', s.p.clone());
          }
        }
      ]
    ]
  },
  {
    d: 8,
    th: 'danger',
    txt: '…ou <b>FOUDROYER</b> ce qui vous déplaît. Ils retiennent la leçon. En général. Parfois. Bon, ça dépend.',
    shot: { tg: () => (cineWolf() || colonies[0]).p, follow: 1, r: 14.6, tilt: 0.55, orb: -0.12 },
    thought: 1,
    on() {
      const w = cineWolf();
      if (w) {
        w.flee = 0;
      }
    },
    at: [
      [
        2,
        () => {
          const w = cineWolf();
          if (w) {
            foi = 100;
            applyPow('bolt', w.p.clone());
          }
        }
      ]
    ]
  },
  {
    d: 9,
    th: 'calm',
    txt: "Mais bénissez n'importe quand, et ils inventent des <b>superstitions</b> : danser autour d'un caillou pour chasser les loups. Ça ne marche pas. Ils le feront quand même.",
    shot: { tg: () => colonies[0].p, r: 14.2, tilt: 0.7, orb: 0.3 },
    thought: 1,
    on() {
      colonies[0].prayer = null;
      for (const w of loups) w.gone = true;
      loups = loups.filter(w => !w.gone);
      for (const s of moutons) if (s.alive && s.col === 0 && s.p.dot(colonies[0].p) > Math.cos(0.25)) s.ritual = 9;
    },
    at: [[3, () => onomatopee('TAM-TAM !', colonies[0].p, '#ffd23f', 1.1)]]
  },
  {
    d: 9,
    th: 'calm',
    title: 1,
    txt: 'Le cycle divin : <b>ils agissent, vous jugez, ils apprennent</b>. Faites-en des guerriers, des sages ou des bâtisseurs… sans jamais les toucher. Bonne chance. Vraiment.',
    shot: { tg: () => colonies[0].p, r: 30, tilt: 0.35, orb: 0.18, k: 0.8 }
  }
];
const CINE_TITLE = document.getElementById('cineTitle').innerHTML;
function startCine() {
  audioInit();
  $('cineGate').hidden = true;
  $('intro').hidden = true;
  $('end').hidden = true;
  if (slowmo) setSlow(false);
  resetWorld();
  mode = 'cine';
  scen = null;
  tutoS = null;
  setAllowed(null);
  newWorld({ cols: 1, dens: 1, sheep: 14 });
  const c = colonies[0];
  c.prayT = 1e9;
  const tc = ((Math.atan2(c.p.z, c.p.x) / TAU) * DAY + DAY) % DAY;
  cine = {
    i: -1,
    t: 0,
    bt: 0,
    sunT: tc - 8,
    theme: 'calm',
    cp: camera.position.clone().normalize().multiplyScalar(60),
    cl: c.p.clone().multiplyScalar(R),
    up: c.p.clone(),
    orb0: 0,
    shown: 0,
    done: [],
    list: CINE
  };
  colonies.forEach((cc, ci) => colonyTick(cc, ci, 0));
  taleClear();
  $('cineTitle').innerHTML = CINE_TITLE;
  $('cineTitle').classList.remove('chap');
  $('cine').querySelector('.who').textContent = 'Le Narrateur';
  $('cineSkip').textContent = 'Passer l’intro ▸▸';
  document.body.classList.add('cine');
  $('cine').hidden = false;
  $('cineTitle').classList.remove('on');
  $('cineDots').innerHTML = CINE.map(() => '<i></i>').join('');
  commence = true;
  enPause = false;
  choisi = null;
  setTool('look', true);
  setSpeed(1);
  applySnd();
  cineNext();
}
function cineNext() {
  cine.i++;
  if (cine.i >= cine.list.length) return endCine();
  const b = cine.list[cine.i];
  cine.bt = 0;
  cine.shown = 0;
  cine.theme = b.th;
  cine.done = [];
  cine.orb0 = rnd(0, TAU);
  [...$('cineDots').children].forEach((d, k) => d.classList.toggle('on', k <= cine.i));
  document.body.classList.toggle('cineth', !!b.thought);
  $('cineTitle').classList.toggle('on', !!b.title);
  $('cineTxt').innerHTML = '';
  if (b.on) b.on();
}
function cineTick(rdt) {
  const b = cine.list[cine.i];
  if (!b) return;
  cine.t += rdt;
  cine.bt += rdt;
  cine.sunT += rdt * 0.25;
  for (const [k, [at, f]] of (b.at || []).entries())
    if (!cine.done[k] && cine.bt >= at) {
      cine.done[k] = 1;
      f();
    }
  const plain = b.txt.replace(/<[^>]+>/g, ''),
    n = Math.min(plain.length, Math.floor(cine.bt * 42));
  if (n > cine.shown) {
    if (sortieAudio && sndMode < 2 && sortieAudio.ctx.state === 'running' && plain[n - 1] && /[a-zà-ÿ]/i.test(plain[n - 1]) && n % 3 === 0)
      tone('square', rnd(480, 600), 0, sortieAudio.ctx.currentTime + 0.01, 0.03, 0.045, sortieAudio.sfx, { lp: 1800 });
    cine.shown = n;
    $('cineTxt').innerHTML = n >= plain.length ? b.txt : esc(plain.slice(0, n));
  }
  if (b.title) {
    const k = clamp(cine.bt / 0.7, 0, 1),
      e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
    $('cineTitle').style.transform = `translate(-50%,-50%) scale(${(0.2 + 0.8 * e).toFixed(3)}) rotate(-4deg)`;
  }
  if (cine.bt >= b.d && cine.shown >= plain.length) cineNext();
}
function cineCam(rdt) {
  const b = cine.list[cine.i] || cine.list[cine.list.length - 1],
    sh = b.shot,
    n = cv.copy(sh.tg()).normalize();
  ca.set(0, 1, 0).cross(n);
  if (ca.lengthSq() < 1e-4) ca.set(1, 0, 0).cross(n);
  ca.normalize();
  cb.crossVectors(n, ca);
  const th = cine.orb0 + sh.orb * cine.bt,
    st = Math.sin(sh.tilt),
    ct = Math.cos(sh.tilt);
  cu.copy(n)
    .multiplyScalar(ct)
    .addScaledVector(ca, Math.cos(th) * st)
    .addScaledVector(cb, Math.sin(th) * st)
    .normalize()
    .multiplyScalar(sh.r);
  const k = 1 - Math.exp(-(sh.k || 1.6) * rdt);
  {
    const r0 = cine.cp.length(),
      r1 = cu.length(),
      dn = cine.cp.clone().normalize().lerp(cu.normalize(), k).normalize();
    let rr = r0 + (r1 - r0) * k;
    rr = Math.max(rr, R * (1 + Math.max(Planete.altitude(dn), 0)) + 2.4);
    cine.cp.copy(dn).multiplyScalar(rr);
  }
  cine.cl.lerp(n.clone().multiplyScalar(R * (1 + Math.max(Planete.altitude(n), 0))), Math.min(1, k * (sh.follow ? 2.5 : 1.4)));
  cine.up.lerp(n, k).normalize();
  camera.position.copy(cine.cp);
  camera.up.copy(cine.up);
  camera.lookAt(cine.cl);
}
function endCine() {
  if (!cine) return;
  const ch = cine.chap;
  cine = null;
  if (ch) {
    document.body.classList.remove('cine', 'cineth');
    $('cine').hidden = true;
    $('cineTitle').classList.remove('on');
    startMode(ch);
    return;
  }
  store.set('introSeen', 1);
  document.body.classList.remove('cine', 'cineth');
  $('cine').hidden = true;
  $('cineTitle').classList.remove('on');
  resetWorld();
  mode = 'sandbox';
  newWorld();
  bgFresh = true;
  commence = false;
  enPause = true;
  choisi = null;
  colonies.forEach((c, ci) => colonyTick(c, ci, 0));
  traditions();
  Regard.viser(colonies[0].p);
  positionDeVue.th = positionDeVue.tth;
  positionDeVue.ph = positionDeVue.tph;
  positionDeVue.tth = null;
  positionDeVue.d = 20;
  applySnd();
  uiTick();
  $('menu').querySelector('[data-m=resume]').hidden = true;
  $('intro').hidden = false;
  ($('menu').querySelector('.mbtn:not([hidden])') || $('go')).focus();
}
$('cineSkip').addEventListener('click', endCine);
$('cineCap').addEventListener('click', () => {
  if (!cine) return;
  const b = cine.list[cine.i],
    plain = b.txt.replace(/<[^>]+>/g, '');
  if (cine.shown < plain.length) cine.bt = Math.max(cine.bt, plain.length / 42 + 0.01);
  else cineNext();
});
$('cineGo').addEventListener('click', startCine);
$('cineNo').addEventListener('click', () => {
  $('cineGate').hidden = true;
  store.set('introSeen', 1);
  ($('menu').querySelector('.mbtn:not([hidden])') || $('go')).focus();
});
addEventListener(
  'keydown',
  e => {
    if (!cine) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      endCine();
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      e.stopImmediatePropagation();
      $('cineCap').click();
    }
  },
  true
);
canvas.addEventListener('pointerup', () => {
  if (cine) $('cineCap').click();
});
let menuSpeed = 1;
function openMenu() {
  if (PAGE === 'cozy') return czPanel(true);
  if (commence) {
    menuSpeed = enPause ? 0 : speed;
    setSpeed(0);
  }
  $('menu').querySelector('[data-m=resume]').hidden = !commence || (scen && scen.done);
  $('intro').hidden = false;
  ($('menu').querySelector('.mbtn:not([hidden])') || $('go')).focus();
}
function resumeMenu() {
  $('intro').hidden = true;
  setSpeed(menuSpeed);
}
function renderStars() {
  for (const el of document.querySelectorAll('[data-st]')) {
    const n = bestStars[el.dataset.st] || 0;
    el.textContent = n ? '★'.repeat(n) + '☆'.repeat(3 - n) : '';
    el.setAttribute('aria-label', n ? `meilleur résultat : ${n} sur 3` : '');
  }
  for (const b of $('menu').querySelectorAll('.mbtn.ch')) {
    const k = b.dataset.m,
      lk = chLocked(k),
      sm = b.querySelector('small');
    b.classList.toggle('lock', lk);
    b.setAttribute('aria-disabled', lk);
    sm.textContent = lk ? `🔒 Terminez d'abord « ${SCEN[CAMP[CAMP.indexOf(k) - 1]].n} »` : sm.dataset.s;
  }
}
function openTrailer(on) {
  const v = $('trVid');
  $('trailer').hidden = !on;
  if (on) {
    if (!v.src) {
      v.src = 'lordsheep_intro.mp4';
      v.onerror = () => {
        $('trErr').hidden = false;
        v.hidden = true;
      };
    }
    if (sortieAudio && sortieAudio.ctx.state === 'running') sortieAudio.ctx.suspend();
    v.play().catch(() => {});
    $('trClose').focus();
  } else {
    v.pause();
    if (sortieAudio && sortieAudio.ctx.state === 'suspended' && sndMode < 2) sortieAudio.ctx.resume();
  }
}
$('trClose').addEventListener('click', () => openTrailer(false));
$('trailer').addEventListener('click', e => {
  if (e.target.id === 'trailer') openTrailer(false);
});
addEventListener(
  'keydown',
  e => {
    if (!$('trailer').hidden && e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      openTrailer(false);
    }
  },
  true
);
$('menu').addEventListener('click', e => {
  const b = e.target.closest('[data-m]');
  if (!b || b.disabled) return;
  const m = b.dataset.m;
  if (m === 'cozy' && PAGE !== 'cozy') {
    location.href = 'index.html';
    return;
  }
  if (m === 'resume') resumeMenu();
  else if (m === 'intro') startCine();
  else if (m === 'trailer') openTrailer(true);
  else if (m === 'sandbox') {
    if (bgFresh && mode === 'sandbox') play();
    else startMode('sandbox');
  } else if (m === 'cont') continueGame();
  else if (b.classList.contains('lock')) {
    b.classList.remove('nope');
    void b.offsetWidth;
    b.classList.add('nope');
    announce('Chapitre verrouillé : terminez le chapitre précédent.');
  } else if (SCEN[m]) playChapter(m);
  else startMode(m);
});
$('menuBtn').addEventListener('click', () => {
  document.body.classList.remove('more');
  $('moreBtn').setAttribute('aria-expanded', 'false');
  openMenu();
});
$('moreBtn').addEventListener('click', () => {
  const on = document.body.classList.toggle('more');
  $('moreBtn').setAttribute('aria-expanded', on);
  $('moreBtn').querySelector('span').textContent = on ? 'Moins' : 'Plus';
});
for (const b of $('moreMenu').querySelectorAll('button'))
  b.addEventListener('click', () => {
    if (b.id !== 'thBtn' && b.id !== 'sndBtn') {
      document.body.classList.remove('more');
      $('moreBtn').setAttribute('aria-expanded', 'false');
    }
  });
addEventListener('pointerdown', e => {
  if (document.body.classList.contains('more') && !e.target.closest('#moreMenu,#moreBtn')) {
    document.body.classList.remove('more');
    $('moreBtn').setAttribute('aria-expanded', 'false');
  }
});
const setColMin = on => {
  document.body.classList.toggle('colmin', on);
  $('colTog').setAttribute('aria-expanded', !on);
  $('colTog').textContent = on ? '▾' : '▴';
  $('colTog').title = on ? 'Afficher toutes les fiches des colonies' : 'Ne montrer que les colonies qui ont besoin de vous';
};
$('colChips').addEventListener('click', e => {
  const b = e.target.closest('[data-c]');
  if (!b) return;
  follow = false;
  const k = b.dataset.c;
  Regard.viser(k === 'w' ? (tanieres[0] || colonies[0]).p : k === 'p' ? (cochons.find(p => p.alive) || cochons[0]).p : colonies[+k].p);
  positionDeVue.d = Math.min(positionDeVue.d, 24);
});
$('colTog').addEventListener('click', () => setColMin(!document.body.classList.contains('colmin')));
setColMin(true);
$('mapBtn').addEventListener('click', () => toggleMap(!carteDesReperes.on));
$('cMap').addEventListener('click', () => toggleMap(!carteDesReperes.on));
$('bmClose').addEventListener('click', () => toggleMap(false));
$('bmRules').addEventListener('click', e => {
  const b = e.target.closest('[data-bm]');
  if (!b) return;
  const [k, i] = b.dataset.bm.split(':');
  setMapRule({ i: +i, wolf: k === 'w' });
});
$('zIn').addEventListener('click', () => {
  confortDeVue.rapprocher(0.85);
});
$('zOut').addEventListener('click', () => {
  confortDeVue.rapprocher(1.18);
});
$('cNext').addEventListener('click', () => {
  if (!colonies.length) return;
  follow = false;
  colCycle = (colCycle + 1) % colonies.length;
  Regard.viser(colonies[colCycle].p);
  announce(`Vue sur ${colonies[colCycle].name}`);
});

/* Stockage : base de l'artifact si disponible, sinon stockage du navigateur */
const store = (() => {
  let ready = null;
  const init = () =>
    ready ||
    (ready = (async () => {
      try {
        const use = window.claude && window.claude.use;
        if (typeof use !== 'function') return null;
        const to = () => new Promise(r => setTimeout(() => r(null), 8000));
        const db = await Promise.race([use('db'), to()]),
          u = await Promise.race([use('user'), to()]);
        if (!db || !u) return null;
        const id = await u.id();
        return id ? { db, base: 'data/users/' + id + '/' } : null;
      } catch (e) {
        return null;
      }
    })());
  const ls = {
    get(k) {
      try {
        const v = localStorage.getItem('lordsheep.' + k);
        return v ? JSON.parse(v) : null;
      } catch (e) {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem('lordsheep.' + k, JSON.stringify(v));
      } catch (e) {}
    }
  };
  return {
    async get(k) {
      const r = await init();
      if (r) {
        try {
          const sn = await r.db.doc(r.base + k).get();
          if (sn.exists) return JSON.parse(sn.data().json);
        } catch (e) {}
      }
      return ls.get(k);
    },
    async set(k, v) {
      ls.set(k, v);
      const r = await init();
      if (r) {
        try {
          await r.db.doc(r.base + k).set({ json: JSON.stringify(v), t: Date.now() });
        } catch (e) {}
      }
    }
  };
})();
let saving = false,
  saveT = 0,
  savedGame = null;
function saveGame() {
  if (saving || mode !== 'sandbox' || !commence || !colonies.length) return;
  saving = true;
  const v = { s: snap(), day: Math.floor(T / DAY) + 1, at: Date.now() };
  savedGame = v;
  store.set('save', v).finally(() => {
    saving = false;
  });
}
function showCont(v) {
  if (!v || !v.s || v.s.v !== 3) return;
  savedGame = v;
  const b = $('menu').querySelector('[data-m=cont]');
  b.hidden = false;
  $('contInfo').textContent =
    `Bac à sable · jour ${v.day} · ${new Date(v.at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}`;
}
function continueGame() {
  if (!savedGame) return;
  resetWorld();
  mode = 'sandbox';
  try {
    load(savedGame.s);
  } catch (e) {
    console.error(e);
    resetWorld();
    newWorld();
  }
  colonies.forEach((c, ci) => colonyTick(c, ci, 0));
  traditions();
  Regard.viser(colonies[0].p);
  positionDeVue.th = positionDeVue.tth;
  positionDeVue.ph = positionDeVue.tph;
  positionDeVue.tth = null;
  ecrireAuJournal('Partie reprise.');
  play();
}
addEventListener('visibilitychange', () => {
  if (document.hidden) saveGame();
});
store.get('save').then(showCont);
store.get('ach').then(v => {
  achGot = Object.assign(v || {}, achGot);
  renderAchBtn();
});
store.get('stars').then(v => {
  bestStars = v || {};
  renderStars();
});

/* Panneau d'équilibrage (F2) */
const TUNES = [
  ['smell', 'Flair des loups', 0.5, 1.6, 0.1],
  ['cost', 'Coût des pouvoirs', 0.5, 2, 0.1],
  ['rite', 'Seuil des superstitions et tabous', 1, 10, 0.5],
  ['reward', 'Récompense des prières', 0.5, 2, 0.1],
  ['hunger', 'Faim des moutons', 0.5, 2, 0.1],
  ['rival', 'Activité du Grand Loup (0 : absent)', 0, 2, 0.25]
];
$('tuneSl').innerHTML = TUNES.map(
  ([k, l, a, b, st]) =>
    `<label for="tu_${k}">${l}<output id="to_${k}">${TUNE[k]}</output><input type="range" id="tu_${k}" min="${a}" max="${b}" step="${st}" value="${TUNE[k]}"></label>`
).join('');
$('tuneSl').addEventListener('input', e => {
  const k = e.target.id.slice(3);
  if (!(k in TUNE)) return;
  TUNE[k] = +e.target.value;
  $('to_' + k).textContent = TUNE[k];
  if (k === 'cost') {
    TOOLS.forEach(t => {
      t.c = Math.round(t.c0 * TUNE.cost);
    });
    renderTools();
    setHint();
  }
  $('tuneOut').textContent = 'Réglages : ' + JSON.stringify(TUNE);
});
$('tuneOut').textContent = 'Réglages : ' + JSON.stringify(TUNE);
function toggleTune() {
  const t = $('tune');
  t.hidden = !t.hidden;
  if (!t.hidden) tuneStats();
  announce(t.hidden ? 'Panneau d’équilibrage fermé' : 'Panneau d’équilibrage ouvert');
}
function tuneStats() {
  if ($('tune').hidden) return;
  const sm = compteurs.samples,
    old = sm.find(x => x.T >= T - 62) || sm[0],
    dt = old ? Math.max(1, T - old.T) : 1;
  const gm = old ? ((compteurs.gain - old.g) / dt) * 60 : 0,
    sp = old ? ((compteurs.spent - old.s) / dt) * 60 : 0,
    tot = compteurs.prayOk + compteurs.prayKo;
  const rows = [
    ['Mode', scen ? scen.d.n : mode === 'tuto' ? 'Tutoriel' : 'Bac à sable'],
    ['Temps', fmtT(T)],
    ['Foi', `${Math.floor(foi)} · +${gm.toFixed(0)}/min · −${sp.toFixed(0)}/min`],
    ['Prières', tot ? `${compteurs.prayOk} réussies sur ${tot} (${Math.round((compteurs.prayOk / tot) * 100)} %)` : 'aucune'],
    ...colonies.map(c => [
      c.name,
      `${plural(c.pop, 'mouton')} · ferveur ${Math.round(c.piety * 100)} % · ${plural(c.rites.size, 'rite')} · ${plural(c.taboos.size, 'tabou')}`
    ]),
    ['Loups', `${loups.length} · ${tanieres.map(d => `${DEN_ST[d.stage]} (vivres ${d.food.toFixed(0)})`).join(', ') || 'aucune tanière'}`],
    [
      'Faune',
      `${plural(corbeaux.length, 'corbeau')} · ${plural(castors.length, 'castor')}${lesBarrages.site ? ` · barrage ${Math.round(lesBarrages.prog * 100)} %` : ''}${biomes.des ? ' · un désert' : ''}`
    ],
    [
      'Nature',
      `${SEAS[ecosysteme.si]} · herbe ${herbes.length} (mortes ${compteurs.grassDead || 0}) · arbres ${arbres.filter(t => t.amt >= 1).length}/${arbres.length} (morts ${compteurs.treesDead || 0}) · roches ${rochers.filter(r => r.amt >= 1).length}/${rochers.length} · lapins ${lapins.length} (mangés ${compteurs.rabbitsEaten || 0}) · nuages ${averses.length}`
    ],
    ['Image', `${performances.fps} i/s · résolution ×${performances.pr}${performances.lowFx ? ' · effets allégés' : ''}`],
    ['Grand Loup', `foi ${Math.round(rival.foi)}`],
    ['Chiens', `${chiens.length} (apprivoisés : ${compteurs.dogs}, bénédictions utiles : ${compteurs.tameN})`],
    [
      'Morts',
      Object.entries(deaths)
        .map(([k, v]) => `${k} ${v}`)
        .join(', ') || 'aucune'
    ]
  ];
  $('tuneStats').innerHTML = rows.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('');
}
