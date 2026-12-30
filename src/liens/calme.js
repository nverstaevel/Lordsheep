/* ================= v194 : le calme =================
   Moins de messages, mieux choisis ; et un carnet qu'on feuillette par chapitres, au lieu d'une liste de mille pages. */
class BetesAuCalme {
  k = 'fin';
  q = '';
  L = [
    ['fin', '✨', 'Dernières pages'],
    ['haiku', '🪶', 'Haïkus entendus'],
    ['pres', '🌾', 'Prés'],
    ['foret', '🌳', 'Forêts'],
    ['eau', '🦆', 'Lacs et rivières'],
    ['mer', '🌊', 'Mers et rivages'],
    ['mont', '⛰️', 'Montagnes'],
    ['chaud', '🏜️', 'Désert, savane, bush'],
    ['jungle', '🌴', 'Jungle'],
    ['froid', '❄️', 'Grand froid'],
    ['ciel', '🌙', 'Ciel et saisons'],
    ['sous', '🕳️', 'Sous la terre']
  ];
  C = null;
  H = [];

  initialiser() {
    if (this.C) return;
    this.C = new Map();
    const vu = new Set();
    for (const b of BOOK) {
      if (vu.has(b[0])) continue;
      vu.add(b[0]);
      const k = chaDe(b);
      if (!this.C.has(k)) this.C.set(k, []);
      this.C.get(k).push(b);
    }
    this.A = [...this.C.values()].flat();
  }

  rendre() {
    this.initialiser();
    const vu = b => contemplation.book[b[0]],
      q = chaNu(this.q.trim()),
      el = $('czbL');
    let h = '',
      dit = '';
    for (const e of document.querySelectorAll('#chC button')) {
      const on = !q && e.dataset.k === this.k;
      e.setAttribute('aria-pressed', on);
    }
    if (q) {
      const L = this.A.filter(b => vu(b) && chaNu(b[2] + ' ' + b[3] + ' ' + b[4]).includes(q));
      dit = L.length ? `${L.length} page${L.length > 1 ? 's' : ''}` : 'Rien encore à ce nom-là.';
      h = L.slice(0, 60).map(chaCarte).join('');
    } else if (this.k === 'haiku') {
      dit = this.H.length ? 'Les derniers, le plus récent en haut.' : 'Aucun pour l’instant. Ils viennent tout seuls.';
      h = this.H.map(t => `<div class="hk">${t.replace(/\n/g, '<br>')}</div>`).join('');
    } else if (this.k === 'fin') {
      const L = this.A.filter(vu)
        .sort((a, b) => contemplation.book[b[0]] - contemplation.book[a[0]])
        .slice(0, 18);
      dit = L.length ? '' : 'Tout reste à voir.';
      h = L.map(chaCarte).join('');
    } else {
      const T = this.C.get(this.k) || [],
        L = T.filter(vu),
        R = T.filter(b => !vu(b));
      h = L.map(chaCarte).join('');
      if (R.length)
        h += `<p class="pi">${L.length ? 'Encore à découvrir ici, par exemple :' : 'Rien ici pour l’instant. Pour commencer :'}<br>${chaPistes(
          R,
          4
        )
          .map(b => '· ' + b[4])
          .join('<br>')}</p>`;
    }
    const nom = this.L.find(c => c[0] === this.k),
      T = this.C.get(this.k);
    el.innerHTML = insecable(h);
    $('thV').innerHTML =
      `${q ? '' : `<b>${nom[2]}</b>${T && T.filter(vu).length ? `, ${T.filter(vu).length} rencontre${T.filter(vu).length > 1 ? 's' : ''}` : ''} `}${dit}`;
    $('czbV').hidden = !!q || this.k !== 'fin';
  }

  carnet() {
    this.initialiser();
    if (!$('chC')) {
      const d = document.createElement('div');
      d.id = 'thF';
      d.innerHTML =
        '<input id="thQ" type="search" placeholder="Chercher : renard, neige, nuit…" aria-label="Chercher dans le carnet" autocomplete="off">';
      const c = document.createElement('div');
      c.id = 'chC';
      c.setAttribute('role', 'group');
      c.setAttribute('aria-label', 'Chapitres');
      const p = document.createElement('p');
      p.id = 'thV';
      p.setAttribute('aria-live', 'polite');
      $('czbV').before(d, c);
      $('czbL').before(p);
      $('czbL').after($('czbV'));
      $('thQ').addEventListener('input', () => {
        this.q = $('thQ').value;
        this.rendre();
      });
      c.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        this.k = b.dataset.k;
        this.q = $('thQ').value = '';
        this.rendre();
      });
    }
    $('chC').innerHTML = this.L.map(([k, e, n]) => {
      const T = this.C.get(k),
        v = T ? T.filter(b => contemplation.book[b[0]]).length : k === 'haiku' ? this.H.length : 0;
      return `<button data-k="${k}" aria-pressed="false" title="${n}" aria-label="${n}${T || k === 'haiku' ? `, ${v}` : ''}">${e}</button>`;
    }).join('');
    this.rendre();
  }

  /* un haïku entendu se retrouve */
  noter(t) {
    if (!t.includes('\n')) return;
    const i = this.H.indexOf(t);
    if (i >= 0) this.H.splice(i, 1);
    this.H.unshift(t);
    this.H.length = Math.min(this.H.length, 60);
    clearTimeout(this.s);
    this.s = setTimeout(() => store.set('haikus', this.H), 1500);
  }
}
const betesAuCalme = new BetesAuCalme();
const CHR = [
  ['sous', /galerie|terrier.*coupe|sous (la|le) (terre|sol)|puis zoomez encore|zoomez encore/i],
  ['jungle', /jungle|bras mort|h[ée]liconia|fromager|cimes|brom[ée]liac/i],
  [
    'chaud',
    /d[ée]sert|savane|bush|acacia|girafe|dune|eucalyptus|billabong|termiti|suricat|chameau|dromadaire|z[èe]bre|gnou|[ée]l[ée]phant|kangourou|piste/i
  ],
  [
    'mer',
    /\bmers?\b|r[ée]cif|large|lagon|mar[ée]e|\bfonds?\b|c[ôo]tes?\b|plage|estran|falaise|mangrove|[îi]le|corail|algue|laminaire|rivage|dauphin|baleine|rocher|gr[èe]ve|vasi[èe]re|sous l’eau/i
  ],
  ['froid', /banquise|glace|toundra|p[ôo]le|manchot|iceberg/i],
  ['mont', /montagne|sommet|alpage|versant|cr[êe]te|hauteur|volcan|source chaude|geyser/i],
  ['eau', /\blacs?\b|rivi[èe]re|ruisseau|roseau|berge|n[ée]nuphar|castor|loutre|[ée]tang|mares?\b|l’eau/i],
  ['foret', /for[êe]t|\bbois\b|arbre|lisi[èe]re|mousse|branche|champignon|lande/i],
  ['ciel', /ciel|nuit|lune|[ée]toile|nuage|orage|averse|pluie|printemps|[ée]t[ée]|automne|hiver|aube|cr[ée]puscule|soleil|vent/i]
];
function chaDe(b) {
  if (b[0].startsWith('s_ut')) return 'sous';
  for (const t of [b[4], b[2] + ' ' + b[3]])
    for (const [k, r] of CHR) if (r.test(t || '') && !(k === 'ciel' && t !== b[4] && 'sheep rabbit deer'.includes(b[0]))) return k;
  return 'pres';
}

const chaCarte = b => `<div>${carnetDessine.instance(b[0])}<i>${b[1]}</i><b>${b[2]}</b>${b[3]}</div>`,
  chaNu = s =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
/* un mélange stable pour la journée : les pistes ne changent pas à chaque ouverture */
function chaPistes(L, n) {
  const j = Math.floor(Date.now() / 864e5),
    M = [...L].sort((a, b) => hmH(a[0].length + a[2].length, j + a[3].length) - hmH(b[0].length + b[2].length, j + b[3].length)),
    S = new Set(),
    R = [];
  for (const b of M) {
    if (S.has(b[4]) || R.length >= n) continue;
    S.add(b[4]);
    R.push(b);
  }
  return R;
}

setTimeout(() =>
  store
    .get('haikus')
    .then(v => {
      if (Array.isArray(v))
        betesAuCalme.H = [
          ...new Set([...betesAuCalme.H, ...v.filter(t => typeof t === 'string' && t.length < 160 && !/[<>&]/.test(t))])
        ].slice(0, 60);
    })
    .catch(() => 0)
);
/* une annonce ne revient pas deux fois dans la même journée de la planète */
const CHD = new Map();
function chaNeuf(t) {
  const a = CHD.get(t);
  if (a !== undefined && heureDuMonde - a < 288 && heureDuMonde >= a) return false;
  CHD.set(t, heureDuMonde);
  return true;
}
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>#chC{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:0 0 6px}#chC button{font:22px/1 system-ui,sans-serif;min-height:46px;padding:0;border:1px solid #c9d4de;border-radius:14px;background:#fff;color:#2a2a35;cursor:pointer}#thV b{font:600 19px Comic Neue,sans-serif;color:#2b4a6f;margin-right:4px}#czBook .czcard{background:#fffdf6}@media (min-width:640px){#chC{grid-template-columns:repeat(12,1fr)}}#chC button[aria-pressed=true]{background:#dff0d0;border-color:#5c8a3a}.bk div.hk{font:italic 16px/1.45 Fraunces,Georgia,serif;text-align:center;padding:14px 10px}.bk .pi{grid-column:1/-1;font:italic 16px/1.6 Fraunces,Georgia,serif;color:#4a5262;margin:10px 4px}#thV:empty{display:none}</style>'
);
