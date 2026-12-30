/* ================= v174 : les climats =================
   La planète n'a pas une météo, elle en a huit. Il ne neige jamais sur la savane ni sur le bush : ils ont leurs saisons à eux, et leurs propres colères.
   Chaque pays chaud est une tache aux bords doux ; dedans, la neige et l'automne s'arrêtent, et la terre suit une autre horloge. */
class Climats extends Systeme {
  on = 1;
  fl0 = 0;
  Z = [];
  S = [0, 0, 0, 0, 0];
  st = {};
  F = [];
  cd = 20;
  mo = 0;
  u = 0;
  jp = -1;
  ici = '';
  nu = -1;

  constructor() {
    super('CLX');
  }

  recommencer() {
    this.st = {};
    this.F = [];
    this.Z = [];
    this.nu = -1;
    this.ou = null;
    this.mo = 0;
    this.fl0 = 0;
  }

  vivre(dt) {
    if (this.nu < 0) this.poser();
    this.vivreCl(dt);
  }

  dessiner() {
    clFl.count = 0;
    if (relief.play || !this.F.length) return;
    const vc = contemplation.vc;
    let n = 0;
    for (const f of this.F) {
      if (n >= 150 || f.t <= 0 || f.t > f.l || f.p.dot(vc) < 0.8) continue;
      const k = clamp(Math.min(f.t / 9, (f.l - f.t) / 14), 0.01, 1);
      Dessin.repereEn(
        f.p,
        f.h,
        Planete.rayonDuSol(f.p),
        f.s * (0.35 + 0.65 * k) * 2.3,
        0,
        0.06 * leVent * Math.sin(anim * 1.6 + f.s * 40),
        0,
        k
      );
      clFl.setMatrixAt(n, _zM);
      clFl.setColorAt(n++, f.c);
    }
    clFl.count = n;
    if (n) {
      clFl.instanceMatrix.needsUpdate = true;
      if (clFl.instanceColor) clFl.instanceColor.needsUpdate = true;
    }
  }

  poser() {
    const L = [
      ['savane', savaneEtLagune.on && savaneEtLagune.G && (savaneEtLagune.G.c0 || savaneEtLagune.G.c), 0.25],
      ['bush', bushAustralien.on && bushAustralien.c, 0.27],
      ['jungle', jungle.on && jungle.c, 0.24],
      ['desert', biomes.des && biomes.des.p, biomes.des ? biomes.des.r + 0.02 : 0],
      ['mangrove', mangrove.on && mangrove.c, 0.19]
    ];
    this.Z = L.filter(l => l[1]).map(([k, p, r]) => ({ k, i: CLK9[k], p: p.clone().normalize(), c0: Math.cos(r + 0.17) }));
    for (const v of uCl.value) v.set(0, 0, 0, 2);
    for (const z of this.Z) uCl.value[z.i].set(z.p.x, z.p.y, z.p.z, z.c0);
    for (const t of arbres) t.cl_w = undefined;
    for (const g of herbes) g.cl_w = undefined;
    this.nu = arbres.length;
    buildIce();
  }

  /* à quel point un endroit est chaud toute l'année ; en haut des montagnes, l'hiver reprend ses droits */
  /* à quel point ce lieu appartient à un climat : 0 dehors, 1 au cœur */
  emprise(q) {
    let w = 0;
    for (const z of this.Z) {
      const d = q.dot(z.p);
      if (d > z.c0) w = Math.max(w, adoucirEntre(z.c0, z.c0 + 0.064, d + _clN(q)));
    }
    return w > 0 ? w * (1 - adoucirEntre(0.1, 0.17, Planete.altitude(q))) : 0;
  }

  hauteurZ(q) {
    let b = null,
      bd = 0;
    for (const z of this.Z) {
      const d = q.dot(z.p) - z.c0;
      if (d > bd) {
        bd = d;
        b = z;
      }
    }
    return b;
  }

  surfaceUn(o) {
    if (o.cl_s === undefined) {
      const z = this.hauteurZ(o.p);
      o.cl_s = z ? z.i : 3;
    }
    return this.S[o.cl_s];
  }

  fleurir(p) {
    if (this.F.length > 100) return;
    for (let i = 0; i < 46; i++) {
      const q = Sphere.autourDe(p, 0.17, q => this.emprise(q) > 0.3 && Planete.altitude(q) > NIVEAU_DES_TERRES + 0.003, 8);
      if (q) this.F.push({ p: q, h: Sphere.capAuHasard(q), t: -rnd(4, 22), l: rnd(70, 120), s: rnd(0.8, 1.5), c: CLFC[i % 5] });
    }
    this.noterVu('fleurs', p);
  }

  noterVu(k, p) {
    this.st['cl' + k] = (this.st['cl' + k] || 0) + 1;
    contemplation.evenement('cl' + k, p);
    Carnet.remarquer('cl' + k, p);
  }

  vivreCl(dt) {
    if (!this.on) return;
    if (Math.abs(arbres.length - this.nu) > 6) this.nu = arbres.length;
    if ((this.u -= dt) <= 0) {
      this.u = 1;
      for (const z of this.Z) {
        this.S[z.i] = clSec(z.k);
        uCs.value[z.i] = this.S[z.i];
      }
      /* la première pluie de la savane : toute la plaine l'attendait */
      const s = clSec('savane'),
        Z = this.Z.find(z => z.k === 'savane');
      if (Z) {
        if (s > 0.25) this.mo = 1;
        else if (this.mo && s < 0 && !orages.ev && contemplation.vc.dot(Z.p) > 0.86) {
          this.mo = 0;
          if (lancerUnTemps('deluge', contemplation.vc)) this.noterVu('mousson', Z.p);
        }
      }
      /* sur la jungle, il pleut presque chaque après-midi */
      const J = this.Z.find(z => z.k === 'jungle');
      if (J && contemplation.vc.dot(J.p) > 0.95 && !orages.ev) {
        const e = J.p.dot(directionDuSoleil),
          d = e < this.je;
        this.je = e;
        const j = Math.floor(heureDuMonde / DAY);
        if (d && e > 0.15 && e < 0.55 && this.jp !== j) {
          this.jp = j;
          if (Math.random() < 0.75 && lancerUnTemps('averse', J.p)) this.noterVu('aprem', J.p);
        }
      } else if (J) this.je = J.p.dot(directionDuSoleil);
      for (const c of averses)
        if (c.raining && !c.sn) {
          const z = this.hauteurZ(c.p);
          if (z && (z.k === 'desert' || z.k === 'bush') && this.emprise(c.p) > 0.5) {
            c.cl_p = (c.cl_p || 0) + 1;
            if (c.cl_p === 5 && this.fl0 < heureDuMonde) {
              this.fl0 = heureDuMonde + 130;
              this.fleurir(c.p);
            }
          }
        }
    }
    const E = orages.ev;
    if (E && E.k === 'orsec') {
      if (E.t > 5 && E.t < E.life - 5 && (E.bT -= dt) <= 0) {
        E.bT = rnd(4, 9);
        const q = Sphere.autourDe(E.p, 0.2, Planete.estTerre, 10);
        if (q) {
          meteo.eclair(q);
          const a = Sphere.distance(q, contemplation.vc);
          if (a < 0.6) orages.flash = reduceMotion() ? 0.1 : 0.3;
          orages.th.push({ t: 0.6 + a * 7, p: q.clone() });
          this.noterVu('sec', q);
        }
      }
    }
    if (this.F.length) {
      for (const f of this.F) f.t += dt;
      if (this.F[0].t > this.F[0].l + 30) this.F = this.F.filter(f => f.t < f.l);
    }
  }

  ligne(tod) {
    if (!this.on || !this.Z.length || positionDeVue.d > 19 || plongee.on) return '';
    /* l'eau d'une anse, avec la plage sous les yeux, n'est pas la pleine mer */
    const p = contemplation.vc,
      vu = climatEn(p),
      k =
        vu === 'mer' &&
        [0, 1, 2, 3, 4, 5, 6, 7].some(i => Planete.altitude(Sphere.decaler(p, 0.13, i * 0.785, new V3())) > NIVEAU_DES_TERRES)
          ? 'cote'
          : vu,
      D = CLD[k];
    /* loin du pôle, sur la banquise, il fait quand même jour en hiver */
    const contredit = k === 'polaire' && { 1: 'la nuit', 3: 'le jour' }[ecosysteme.si] === tod;
    return `${D[1]} · ${contredit ? SEAS[ecosysteme.si].toLowerCase() : clSais(k)} · ${tod}`;
  }

  emplacement(k) {
    const z = this.Z.find(z => z.k === k);
    if (z) return z.p;
    if (k === 'montagne') {
      const m = relief.L.find(m => m.top);
      return m ? m.top : null;
    }
    if (this.ou && this.ou[k]) return this.ou[k];
    const q = Sphere.chercherLieu(q => climatEn(q) === k && (k !== 'mer' || Planete.altitude(q) < -0.03), 900);
    if (q) (this.ou = this.ou || {})[k] = q.clone();
    return q;
  }
}
const climats = new Climats();
const CLK9 = { savane: 0, bush: 1, jungle: 2, desert: 3, mangrove: 4 };
const uCl = { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 0, 2)) },
  uCs = { value: [0, 0, 0, 0, 0] };

const adoucirEntre = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/* le nom du climat, là où l'on est */
function climatEn(q) {
  const h = Planete.altitude(q);
  if (Planete.estPolaire(q)) return 'polaire';
  if (h > 0.13) return 'montagne';
  const z = climats.hauteurZ(q);
  if (z && climats.emprise(q) > 0.4) return z.k;
  if (h < -0.01) return 'mer';
  let m = 0;
  for (let k = 0; k < 6; k++) if (Planete.altitude(Sphere.decaler(q, 0.09, k * 1.047, _clv)) < -0.004) m++;
  return m > 1 ? 'cote' : 'tempere';
}
const _clv = new V3(),
  _clN = q => 0.012 * Math.sin(q.x * 17 + 3 * Math.sin(q.z * 11)) * Math.sin(q.y * 15 + 2 * Math.sin(q.x * 9)),
  clY = () => (ecosysteme.si + ecosysteme.f) / 4;
/* la sécheresse de chaque pays, de -1 (tout est vert) à 1 (tout craque) : la savane a ses pluies en été, le bush en hiver */
function clSec(k) {
  const s = Math.cos((clY() - 0.375) * TAU),
    an = -0.4 * liensDuMonde.centre();
  return clamp(an * (k === 'jungle' || k === 'mangrove' ? 0.5 : 1) + clSec0(k, s), -1, 1);
}
function clSec0(k, s) {
  return k === 'savane' ? -s : k === 'bush' ? s * 0.9 : k === 'jungle' ? -0.7 : k === 'mangrove' ? -0.4 : 0;
}
const humeurDuClimat = o => (o.cl_w === undefined ? (o.cl_w = climats.emprise(o.p)) : o.cl_w);
/* ---------- ce que le ciel propose, selon l'endroit ---------- */
function clSel(k) {
  const s = ecosysteme.si,
    sec = clSec(k);
  switch (k) {
    case 'savane':
      return sec > 0.3
        ? ['harmattan', 'harmattan', 'tourbillon', 'orsec']
        : sec > -0.2
          ? ['orsec', 'orage', 'tourbillon']
          : ['deluge', 'orage', 'averse', 'deluge'];
    case 'bush':
      return sec > 0.3
        ? ['orsec', 'orsec', 'tourbillon', 'poussiere', 'poussiere']
        : sec > -0.2
          ? ['tourbillon', 'averse', 'orsec']
          : ['averse', 'averse', 'orage'];
    case 'jungle':
      return ['averse', 'averse', 'deluge', 'orage', 'canopee', 'canopee'];
    case 'desert':
      return ['sable', 'sable', 'tourbillon', 'mirage', ...(s === 0 ? ['averse'] : [])];
    case 'mangrove':
      return ['averse', 'deluge', 'entree', 'orage'];
    case 'polaire':
      return s === 3 ? ['blizzard', 'blizzard', 'neige'] : s === 1 ? ['neige', 'blanc'] : ['neige', 'blizzard', 'blanc'];
    case 'montagne':
      return s === 3 ? ['neige', 'blizzard', 'neige'] : s === 1 ? ['orage', 'orage', 'averse'] : ['averse', 'neige', 'orage'];
    case 'cote':
      return [
        ['entree', 'giboulee', 'averse', 'entree'],
        ['entree', 'trombe', 'averse', 'orage'],
        ['bruine', 'averse', 'trombe', 'entree'],
        ['neige', 'bruine', 'entree']
      ][s];
    case 'mer':
      return [
        ['averse', 'trombe', 'entree'],
        ['trombe', 'orage', 'entree'],
        ['averse', 'trombe', 'bruine'],
        ['bruine', 'averse']
      ][s];
    default: {
      const sc = liensDuMonde.centre(),
        L = mtoSel().filter(k => k !== 'trombe' && !(sc < -0.35 && k === 'deluge'));
      if (sc < -0.35 && s < 3) L.push('tourbillon', 'mirage');
      if (sc > 0.4 && s < 3) L.push('deluge', 'averse');
      if (s === 0 || (s === 1 && !grandEte.estSec()) || (s === 2 && Math.random() < 0.4)) L.push('orage', 'orage');
      if (s === 3 && ecosysteme.f > 0.15) L.push('blizzard');
      if (s === 1 || s === 2) L.push('tourbillon');
      return L;
    }
  }
}
/* les événements qui n'existent que là-bas : une brume, une lumière, un vent */
const CLE = {
  harmattan: [80, 110, 0.5],
  poussiere: [38, 55, 0.34],
  canopee: [55, 80, 0.34],
  entree: [60, 90, 0.45],
  mirage: [50, 80, 0.4],
  blanc: [50, 75, 0.5],
  orsec: [48, 66, 0.34]
};
Object.assign(MTOVO, {
  harmattan: 'linear-gradient(180deg,rgba(238,206,150,.86),rgba(232,196,138,.3) 70%,rgba(226,184,122,.55))',
  poussiere: 'radial-gradient(ellipse at 50% 60%,rgba(206,104,58,.35),rgba(168,72,38,.92))',
  canopee: 'linear-gradient(180deg,rgba(214,232,214,.25),rgba(196,220,200,.75) 60%,rgba(188,214,192,.5))',
  entree: 'linear-gradient(90deg,rgba(226,234,240,.85),rgba(214,226,234,.35) 60%,rgba(210,222,232,.6))',
  mirage: 'linear-gradient(180deg,rgba(255,240,206,.1),rgba(255,232,180,.6))',
  blanc: 'radial-gradient(ellipse at 50% 55%,rgba(250,252,255,.35),rgba(240,246,254,.96))',
  orsec: 'linear-gradient(180deg,rgba(62,40,74,.86),rgba(150,84,64,.45) 70%,rgba(196,120,66,.35))'
});
function clPart(k, vc) {
  const E = CLE[k];
  let q = Sphere.autourDe(vc, 0.12, q => Planete.altitude(q) > NIVEAU_DES_TERRES || k === 'entree', 30) || vc.clone();
  orages.ev = { k, p: q.clone(), t: 0, life: rnd(E[0], E[1]), r: E[2], bT: 5 };
  contemplation.evenement(k + 'Start', q);
  orages.n[k] = (orages.n[k] || 0) + 1;
  if (PAGES_DU_CARNET['s_cl' + k]) Carnet.remarquer('cl' + k, q);
}
/* ---------- le désert qui fleurit, quand la pluie s'est trompée de chemin ---------- */
const clFl = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0011, 0.0014, 0.022, 4), '#7f9a5a', Forme.place(0, 0.011, 0)],
    ...[0, 1, 2, 3, 4].map(i => [
      Forme.sphere(0.0046, 5, 4),
      '#ffffff',
      Forme.place(Math.cos(i * 1.257) * 0.0062, 0.0225, Math.sin(i * 1.257) * 0.0062, 1, 0.45, 1)
    ]),
    [Forme.sphere(0.0034, 5, 4), '#ffd76a', Forme.place(0, 0.0245, 0)]
  ]),
  150,
  0
);
const CLFC = ['#ff9ec4', '#ffffff', '#c9a2ff', '#ffc46b', '#ff7d7d'].map(c => new THREE.Color(c));
const _clm = new THREE.Matrix4();

/* ---------- dire où l'on est, sans rien annoncer : la ligne du haut change de mots ---------- */
const CLD = {
  tempere: [
    '🌳',
    'Prairies et forêts',
    'Quatre saisons bien nettes : les bourgeons, les orages, les feuilles rousses, la neige.',
    [2, 3, 2, 1],
    [3, 2, 3, 2],
    'Averses de printemps, orages d’été, première neige.'
  ],
  savane: [
    '🦁',
    'Savane',
    'Il n’y a que deux saisons : celle des pluies et la sèche. Il ne neige jamais.',
    [4, 4, 4, 3],
    [2, 4, 2, 0],
    'La première pluie, l’harmattan qui voile le soleil, les orages secs.'
  ],
  bush: [
    '🦘',
    'Bush',
    'Un été brûlant et roux, un hiver doux et vert, avec un peu de pluie. Il ne neige jamais.',
    [3, 4, 3, 2],
    [1, 0, 1, 3],
    'La poussière rouge, les éclairs sans pluie, le sol qui fleurit après l’averse.'
  ],
  jungle: [
    '🦜',
    'Jungle',
    'Chaud et mouillé toute l’année. Le matin il y a de la brume, et l’après-midi il pleut.',
    [4, 4, 4, 4],
    [4, 4, 4, 4],
    'La brume des grands arbres, la pluie de chaque après-midi.'
  ],
  desert: [
    '🐪',
    'Désert',
    'Les nuages arrivent vides. Une averse tous les quelques ans, et tout fleurit en trois jours.',
    [3, 4, 3, 2],
    [1, 0, 0, 0],
    'Le mur de sable, les mirages, les fleurs d’après la pluie.'
  ],
  mangrove: [
    '🦀',
    'Mangrove',
    'La mer et la forêt respirent ensemble. L’air est lourd, il fait bon toute l’année.',
    [3, 4, 4, 3],
    [3, 4, 3, 2],
    'Les grosses pluies tièdes, la brume qui vient de la mer.'
  ],
  montagne: [
    '🏔️',
    'Montagne',
    'Plus on monte, plus il fait froid. Les nuages s’y cognent : un versant est mouillé, l’autre sec.',
    [1, 2, 1, 0],
    [3, 3, 3, 4],
    'Les orages d’après-midi, la neige qui arrive tôt et part tard.'
  ],
  cote: [
    '🐚',
    'Bord de mer',
    'La mer se réchauffe et se refroidit lentement. Elle adoucit l’hiver et rafraîchit l’été.',
    [2, 3, 2, 2],
    [3, 2, 3, 3],
    'La brume qui entre le matin, les trombes au large.'
  ],
  polaire: [
    '🐧',
    'Glaces',
    'L’hiver, le soleil ne se lève presque pas. L’air est si froid qu’il ne neige qu’un peu.',
    [0, 1, 0, 0],
    [1, 1, 1, 1],
    'Le blizzard, le jour blanc où l’on ne voit plus l’horizon.'
  ],
  mer: [
    '🐋',
    'Pleine mer',
    'C’est ici que naissent les nuages. Le soleil soulève l’eau, le vent l’emporte vers les terres.',
    [2, 3, 2, 2],
    [2, 2, 3, 3],
    'Les trombes, les longues houles d’hiver.'
  ]
};
function clSais(k) {
  const s = clSec(k);
  return k === 'savane'
    ? s > 0.25
      ? 'saison sèche'
      : s < -0.25
        ? 'saison des pluies'
        : clY() < 0.375
          ? 'on attend la pluie'
          : 'l’herbe sèche'
    : k === 'bush'
      ? s > 0.25
        ? 'été brûlant'
        : s < -0.25
          ? 'hiver doux'
          : 'entre deux'
      : k === 'jungle'
        ? 'toujours l’été'
        : k === 'polaire'
          ? ['le jour revient', 'l’été sans nuit', 'la nuit vient', 'la longue nuit'][ecosysteme.si]
          : SEAS[ecosysteme.si].toLowerCase();
}

/* ---------- la page des climats ---------- */
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>#clP .czcard{text-align:left}.cll{border-top:1px solid #d9cfb8;padding:12px 0 10px}.cll h3{font:600 18px/1.3 Comic Neue,sans-serif;margin:0 0 3px;color:#2b4a6f}.cll h3 small{font:italic 14px Fraunces,Georgia,serif;color:#8a5a12;margin-left:6px}.cll p{margin:0 0 6px;font-size:15px;line-height:1.4;color:#2a2a35}.cll p.e{color:#4a5262}.clg{display:grid;grid-template-columns:4.6em repeat(4,1fr);gap:3px 8px;align-items:end;margin:6px 0 8px;font-size:13px;color:#4a5262;max-width:430px}.clg i{display:block;height:var(--h);min-height:2px;border-radius:3px 3px 0 0}.clg .c{background:#c8743a}.clg .p{background:#3f7fb5}.clg span{text-align:center}.clg b{font-weight:600;align-self:center}.clg .n{color:#2a2a35;font-weight:600}</style>'
);
document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="clP" class="czov" hidden><div class="czcard" role="dialog" aria-labelledby="clT"><div class="head"><h2 id="clT">Les climats</h2><button class="czb" id="clX">Fermer</button></div><p class="czsmall">Le même jour, il peut neiger ici et faire sec là-bas. Voici le temps de chaque pays, saison par saison.</p><div id="clL"></div></div></div>'
);
function clOuvre() {
  const ici = climatEn(contemplation.vc),
    S = ['Print.', 'Été', 'Aut.', 'Hiver'],
    N = ['aucune', 'peu', 'un peu', 'beaucoup', 'énormément'],
    T = ['glacial', 'froid', 'doux', 'chaud', 'très chaud'],
    K = Object.keys(CLD).filter(k => !(k in CLK9) || climats.Z.some(z => z.k === k));
  K.sort((a, b) => (b === ici) - (a === ici));
  $('clL').innerHTML =
    K.map(k => {
      const D = CLD[k],
        r = (n, a, c, t) =>
          `<b>${n}</b>` +
          a
            .map(
              (v, i) => `<i class="${c}" style="--h:${2 + v * 7}px" role="img" aria-label="${n}, ${S[i]} : ${t[v]}" title="${t[v]}"></i>`
            )
            .join('');
      return `<div class="cll"><h3>${D[0]} ${D[1]}${k === ici ? '<small>vous êtes ici</small>' : ''}</h3><p>${D[2]}</p><div class="clg">${r('Chaleur', D[3], 'c', T)}${r('Pluie', D[4], 'p', N)}<b></b>${S.map((s, i) => `<span${i === ecosysteme.si ? ' class="n"' : ''}>${s}</span>`).join('')}</div><p class="e">${D[5]}</p>${k !== ici && climats.emplacement(k) ? `<button class="czb" data-k="${k}">Aller voir</button>` : ''}</div>`;
    }).join('') +
    '<div class="cll"><h3>🔎 Tout près, déjà un autre temps</h3><p>La neige fond d’abord du côté du soleil, et reste plus longtemps à l’ombre des collines. Au bord de la mer, elle tient mal. En haut, elle tient toujours.</p></div>';
  $('clP').hidden = false;
  $('clX').focus();
}
function clFerme() {
  $('clP').hidden = true;
}

$('clX').addEventListener('click', clFerme);
$('clP').addEventListener('click', e => {
  if (e.target === $('clP')) return clFerme();
  const b = e.target.closest('[data-k]');
  if (!b) return;
  const p = climats.emplacement(b.dataset.k);
  clFerme();
  if (!p) return;
  if (plongee.on) plongee.sortir();
  if (vieNocturne.on) vieNocturne.sortir();
  Regard.suivre(null);
  contemplation.idle = 0;
  Regard.viser(p);
  confortDeVue.zd = 17;
});
addEventListener(
  'keydown',
  e => {
    if (e.key === 'Escape' && !$('clP').hidden) {
      clFerme();
      e.stopImmediatePropagation();
    }
  },
  true
);
$('czpCy').insertAdjacentHTML('afterend', '<button id="czpCl">🌡️ Les climats</button>');
$('czpCl').addEventListener('click', () => {
  ouvrirLaPause(false);
  clOuvre();
});
climats.brancher();
