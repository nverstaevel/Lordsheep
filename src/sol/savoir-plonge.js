/* ================= v216 : savoir où l'on plonge =================
   Le bouton du bas de l'échelle est une petite coupe du sol sous le regard : sable, terre rouge, roche, glace, fond de mer... Et si quelqu'un habite là, son terrier se voit dans l'image. */
/* dessus, terre, terre plus profonde */
const SOLC = {
  herbe: ['#6cae3e', '#8a5f3a', '#6a4528'],
  foret: ['#3f7a34', '#5f4028', '#452c1c'],
  sable: ['#f6dc92', '#e2b566', '#c08c44'],
  savane: ['#d8b440', '#b57a3c', '#8a5528'],
  jungle: ['#1f8a4c', '#5a3a22', '#3c2415'],
  rouge: ['#d9853f', '#b8482a', '#8a2f1c'],
  mont: ['#9aa48e', '#7c7f88', '#5a5d68'],
  plage: ['#fbe9b8', '#ecd08c', '#c9a45e'],
  tourbe: ['#8a8a3c', '#3c2a20', '#241712'],
  fsable: ['#3fa7d6', '#ecd8a4', '#cdae78'],
  froche: ['#2f86bf', '#8a8c96', '#5e616c'],
  fcorail: ['#35b0d0', '#f0c8b0', '#cf9a88'],
  fabysse: ['#152a5c', '#5a5068', '#382f42'],
  fosse: ['#0a1436', '#2a2644', '#15122a'],
  volcan: ['#4a4444', '#3a3032', '#241c1e'],
  geyser: ['#e8e4d4', '#c8a888', '#96705a'],
  glacier: ['#ffffff', '#bfe2f6', '#84bce2'],
  banquise: ['#ffffff', '#3d9acb', '#1f6494'],
  lacgel: ['#eef9ff', '#4aa6c8', '#8a7450']
};
const SOLN = {
  herbe: 'la terre',
  foret: 'la terre des bois',
  sable: 'le sable',
  savane: 'la terre de la savane',
  jungle: 'la terre de la jungle',
  rouge: 'la terre rouge',
  mont: 'la roche',
  plage: 'le sable de la plage',
  tourbe: 'la tourbe',
  fsable: 'le sable du fond',
  froche: 'le récif',
  fcorail: 'le corail',
  fabysse: 'le fond noir',
  fosse: 'la fosse',
  volcan: 'le volcan',
  geyser: 'le geyser',
  glacier: 'le glacier',
  banquise: 'la banquise',
  lacgel: 'la glace du lac'
};
/* qui habite là : une bête dans son terrier */
const SOLH = {
  fourmi: '🐜',
  termite: '🐜',
  feuilles: '🐜',
  blaireau: '🦡',
  lapin: '🐇',
  renard: '🦊',
  mulot: '🐁',
  suri: '🐾',
  wombat: '🐾',
  marmotte: '🐾'
};
const SOLT = {
  fourmi: 'la fourmilière',
  termite: 'la termitière',
  feuilles: 'la fourmilière',
  blaireau: 'le terrier du blaireau',
  lapin: 'le terrier',
  renard: 'la tanière du renard',
  mulot: 'le nid du mulot',
  suri: 'le terrier des suricates',
  wombat: 'le terrier du wombat',
  marmotte: 'le terrier de la marmotte',
  racine: 'les racines',
  grotte: 'la grotte'
};
const SOLM = (() => {
  const t = (d, c, w = 2.2) =>
      `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
    f = (d, c) => `<path d="${d}" fill="${c}"/>`;
  return {
    herbe: f('M23 21q-7 5-7 10a7 6 0 0 0 14 0q0-5-7-10z', '#f0dcb4') + t('M23 21v-8M20 38l-1 3M26 38l1 3', '#6cae3e', 2.4),
    foret:
      f('M15 11q8-10 16 0z', '#c8452f') +
      f('M21 11h4v6h-4z', '#f6ead2') +
      t('M23 17l-7 8M23 17l1 10M23 17l8 7M16 25l-4 3M24 27l-4 6M24 27l4 5', '#e8dcc4', 1.7),
    jungle:
      f('M23 14Q10 13 9 4q12 0 14 10zM23 14Q36 13 37 4q-12 0-14 10z', '#2fae62') +
      t('M23 14v7M23 21l-12 3M23 21l-6 8M23 21l1 11M23 21l7 8M23 21l12 3', '#c89a64', 2.2),
    racine: t('M23 14V31M23 19Q14 21 11 31M23 18Q32 21 35 31M23 24Q18 29 18 37M23 25Q29 30 28 38', '#e8c794', 2.6),
    grotte:
      f('M10 35Q9 22 23 21Q37 22 36 35Z', '#1c1d28') + f('M16 23l2 6 2-7zM25 22l2 8 2-8z', '#8a8d98') + f('M20 35l3-7 3 7z', '#9ad8f0'),
    volcan: f('M20 11h6l1 14q9 2 9 8t-13 6q-13 0-13-6t9-8z', '#ff7a2a') + f('M22 13h2l1 15q6 2 6 5t-8 3q-8 0-8-3t6-5z', '#ffd45a'),
    geyser:
      t('M23 16q-4 5 0 9t0 8', '#58c0e4', 3.4) +
      f('M13 33q10-5 20 0q-2 6-10 6t-10-6z', '#58c0e4') +
      t('M18 8q-3-3 0-6M27 8q3-3 0-6', '#ffffff', 2),
    glacier: t('M15 16l3 8-4 6 3 8M30 15l-3 7 4 7-2 8', '#4a92c4', 2) + f('M22 24l3 4-3 5-3-5z', '#ffffff'),
    banquise: f('M0 14h46v7l-9 4-8-4-9 5-10-4-10 3z', '#e6f6fe') + f('M15 33q6-5 12 0l4-3v6l-4-3q-6 5-12 0z', '#ffd38a'),
    lacgel:
      f('M0 14h46v4l-46 1z', '#dff2fc') + f('M0 37q23-5 46 0v9H0z', '#8a7450') + f('M16 28q6-5 12 0l4-3v6l-4-3q-6 5-12 0z', '#ffb06a'),
    sable: t('M8 24q7-4 14 0t15 0M10 32q7-4 13 0t13 0', '#a8763a', 2),
    plage: f('M16 29a7 6 0 0 1 14 0q-7 5-14 0z', '#e8603a') + t('M15 26l-3-4M31 26l3-4M17 32l-3 3M29 32l3 3', '#e8603a', 2.4),
    tourbe: f('M0 15h46v5q-12 3-23 0t-23 1z', '#5a8a96') + t('M12 28h9M25 33h10M16 38h8', '#8a6a44', 2.4),
    fsable: t('M8 27q7-4 14 0t15 0', '#a8884e', 2) + f('M23 28a5 5 0 1 0 .1 0z', '#fff6e4'),
    froche: f('M12 34q0-9 11-9t11 9z', '#23253a') + f('M18 31a2 2 0 1 0 .1 0zM28 31a2 2 0 1 0 .1 0z', '#ffd45a'),
    fcorail: t('M23 32V13M23 24l-8-7M23 21l8-7M15 17v-5M31 14V9', '#ff5a72', 3.6),
    fabysse: t('M14 21v-8M23 21V9M31 21v-6', '#241c30', 5) + f('M23 27a4 4 0 1 0 .1 0z', '#ff8a4a'),
    fosse: f('M23 20a4 4 0 1 0 .1 0zM12 29a2 2 0 1 0 .1 0zM33 31a2.500 2.500 0 1 0 .1 0z', '#6af0e0'),
    mont: t('M10 24l7 5-4 7M29 20l6 6-6 6', '#3e414c', 2) + f('M22 26l3 5-3 6-3-6z', '#b6a0f0'),
    rouge: t('M5 25q18-4 36 0M5 33q18-4 36 0', '#f0a060', 2),
    savane: t('M23 14v23M23 20l-8 9M23 20l8 9', '#efcf8c', 2.2)
  };
})();
/* quel sol, et qui dedans : la même règle que la coupe elle-même */
function solQuoi() {
  if (sousLaTerre.on && sousLaTerre.K && entreeSousLeSol.sk) return entreeSousLeSol.sk;
  let p = faceAuCiel;
  if (!vieNocturne.on && !plongee.on) {
    p = echSol();
    if (!p) return null;
  }
  p = utPres(p);
  if (!p) return null;
  const [k, q] =
    sousLaTerre.K && sousLaTerre.pr && Sphere.distance(sousLaTerre.pr, p) < 0.012
      ? [sousLaTerre.K.k0 || sousLaTerre.K.k, sousLaTerre.pr]
      : utOu(p);
  return [SOLC[k] ? k : SOLC[Planete.paysDuSousSol(q)] ? Planete.paysDuSousSol(q) : 'herbe', k];
}
function solSvg(s, k) {
  const c = SOLC[s],
    mer = /^f/.test(s) && s !== 'foret',
    h = SOLH[k],
    y = mer ? 19 : 13,
    der = (Y, a) => `M0 ${Y}q12-${a} 23 0t23 0V46H0Z`;
  let m = '';
  if (h)
    m = `<path d="M9 ${y}q2 12 9 13" fill="none" stroke="#1d130c" stroke-width="5" stroke-linecap="round"/><ellipse cx="26" cy="29" rx="13" ry="10" fill="#1d130c"/><ellipse cx="26" cy="29" rx="11" ry="8.200" fill="#f3dfb4"/><text x="26" y="34" font-size="13" text-anchor="middle">${h}</text>`;
  else m = SOLM[SOLT[k] ? k : s] || '';
  const herbe = ['herbe', 'foret', 'jungle', 'savane'].includes(s)
    ? `<path d="M9 13V7M14 12V5M32 14V6M37 13V8" stroke="${c[0]}" stroke-width="2.600" stroke-linecap="round"/>`
    : '';
  return `<svg width="46" height="46" viewBox="0 0 46 46" style="border-radius:50%;display:block"><path d="M0 0h46v46H0z" fill="${mer ? c[0] : '#d6ecf6'}"/>${herbe}${mer ? '' : `<path d="${der(12, 3)}" fill="${c[0]}"/>`}<path d="${der(mer ? 20 : 17, 3)}" fill="${c[1]}"/><path d="${der(34, 3)}" fill="${c[2]}"/>${m}</svg>`;
}
function solSync() {
  const el = $('ech'),
    b = el.querySelector('[data-e="t"]');
  if (!el._on || b.hidden) return;
  const q = solQuoi();
  if (!q) {
    b.style.opacity = 0.45;
    return;
  }
  b.style.opacity = '';
  const cle = q.join();
  if (cle !== entreeSousLeSol.sc) {
    entreeSousLeSol.sc = cle;
    entreeSousLeSol.sk = q;
    b.firstElementChild.innerHTML = solSvg(...q);
  }
  if (!sousLaTerre.on) b.setAttribute('aria-label', 'Voir dessous : ' + (SOLT[q[1]] || SOLN[q[0]]));
}
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>#ech [data-e="t"] i{overflow:hidden}#ech [data-e="t"]{transition:opacity .6s}</style>'
);
