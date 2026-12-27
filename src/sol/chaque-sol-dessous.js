/* ================= v189 : chaque sol a son dessous =================
   Ce qu'on trouve sous terre dépend de l'endroit : le pays, l'eau et la mer voisines décident du sol et de qui l'habite, une fois pour toutes. */
const _ssQ = new V3();
/* à quelle distance est l'eau la plus proche */
function ssEau(p) {
  for (let o = 0.015; o <= 0.1; o += 0.015)
    for (let i = 0; i < 12; i++) if (['mer', 'eau'].includes(Planete.pays(Sphere.decaler(p, o, (i * TAU) / 12, _ssQ)))) return o;
  return 1;
}
const ssAuBord = p => {
  for (let i = 0; i < 12; i++) if (Planete.pays(Sphere.decaler(p, 0.045, (i * TAU) / 12, _ssQ)) === 'mer') return true;
  return false;
};
/* les endroits qui ont leur propre dessous, avant les bêtes et les arbres */
function ssLieu(p) {
  if (tourbiere.entrer(p, 0.98) && Planete.altitude(p) > NIVEAU_DES_TERRES) return 'tourbe';
  const y = Planete.pays(p),
    h = Planete.altitude(p);
  if (y === 'mer' && (plongee.on || loupe.on) && grandsFonds.on && h < -0.045 && Sphere.distance(p, grandsFonds.c) < 0.2) return 'fosse';
  if (Planete.estPolaire(p)) return h < 0 ? 'banquise' : 'glacier';
  if (ileVolcan.on && ileVolcan.c && Sphere.distance(p, ileVolcan.c) < 0.14 * ileVolcan.largeur()) return 'volcan';
  if (y === 'mer') {
    const W = smPoids(p.x, p.y, p.z, h);
    if (ocean.sm.some(o => Sphere.distance(o.p, p) < 0.05)) return 'fabysse';
    let b = 0;
    for (let i = 1; i < 7; i++) if (W[i] > W[b]) b = i;
    return ['fsable', 'fsable', 'froche', 'froche', 'fcorail', 'froche', 'fabysse'][b];
  }
  if (y === 'eau') return 'lacgel';
  if (natureDesPays.S && natureDesPays.S.g && Sphere.distance(p, natureDesPays.S.g) < 0.05) return 'geyser';
  return null;
}
/* qui creuserait ici sa maison */
const ssHas = p => hasardSeme((Math.round(p.x * 220) * 7919 + Math.round(p.y * 220) * 104729 + Math.round(p.z * 220) * 31) | 0);
function ssGenre(p) {
  const e = ssEau(p),
    y = Planete.paysDuSousSol(p),
    h = ssHas(p)();
  if (ssAuBord(p)) return 'plage';
  if (e < 0.05) return 'rive';
  return (
    {
      sable: 'sable',
      savane: h < 0.55 ? 'termite' : 'suri',
      jungle: 'feuilles',
      rouge: 'wombat',
      mont: h < 0.5 ? 'marmotte' : 'grotte',
      foret: h < 0.42 ? 'renard' : h < 0.72 ? 'mulot' : 'terre'
    }[y] || (h < 0.38 ? 'terre' : h < 0.68 ? 'mulot' : 'lapin')
  );
}
/* la page du carnet que raconte chaque sol, ou chaque habitant */
const SSE = {
  sable: 'utsable',
  termite: 'utsavane',
  suri: 'utsavane',
  feuilles: 'utjungle',
  wombat: 'utrouge',
  marmotte: 'utmont',
  rive: 'utrive',
  renard: 'utrenard',
  mulot: 'utterre',
  tourbe: 'uttourbe',
  fsable: 'utmer',
  fcorail: 'utrecif',
  froche: 'utmer',
  fabysse: 'utabysse',
  fosse: 'utfosse',
  volcan: 'utvolcan',
  geyser: 'utgeyser',
  grotte: 'utgrotte',
  plage: 'utplage',
  glacier: 'utglacier',
  banquise: 'utbanquise',
  lacgel: 'utlac'
};
