/* ---------- Données de jeu ---------- */
const NA = 13,
  WNA = 6;
const ACTS = [
  'errer au hasard',
  'brouter',
  'aller nager',
  'rentrer à la bergerie',
  'fuir',
  'suivre les autres',
  'charger le loup',
  'couper du bois',
  'tailler la pierre',
  'construire',
  'commercer',
  'monter la garde',
  'faire les foins'
];
const VERB = [
  'errer',
  'brouter',
  'nager',
  'rentrer',
  'fuir',
  'suivre les autres',
  'charger le loup',
  'couper du bois',
  'tailler la pierre',
  'construire',
  'commercer',
  'monter la garde',
  'faire les foins'
];
const NOW = [
  'erre',
  'broute',
  'nage',
  'rentre',
  'fuit',
  'suit les autres',
  'charge le loup',
  'coupe du bois',
  'taille la pierre',
  'construit',
  'commerce',
  'monte la garde',
  'fait les foins'
];
const SHORT = ['errer', 'brouter', 'nager', 'rentrer', 'fuir', 'suivre', 'charger', 'bois', 'pierre', 'bâtir', 'troc', 'garde', 'foin'];
const DUR = [5, 10, 9, 10, 4, 6, 6, 40, 40, 25, 120, 20, 35];
const ACT_TECH = { 7: 'bois', 8: 'pierre', 9: 'charpente', 10: 'troc', 11: 'vigilance', 12: 'agri' };
const ROLE = { 7: 'bûcheron', 8: 'carrier', 9: 'bâtisseur', 10: 'marchand', 11: 'gardien', 12: 'faneur' };
const WACTS = ['rôder', 'chasser seul', 'chasser en meute', 'tendre une embuscade', 'assiéger une bergerie', 'rentrer à la tanière'];
const WSHORT = ['rôder', 'chasser', 'meute', 'embuscade', 'siège', 'tanière'];
const WDUR = [6, 10, 14, 40, 30, 12];
const WACT_ST = [0, 0, 1, 2, 3, 0];
const CAUSE = {
  eboulement: 'éboulement',
  feu: 'incendie',
  chien: 'mordu par un chien de berger',
  noyade: 'noyade',
  loup: 'attaque de loup',
  famine: 'famine',
  foudre: 'foudre divine',
  vieillesse: 'vieillesse',
  troupeau: 'tué par le troupeau'
};
const NAMES = [
  'Flocon',
  'Caramel',
  'Bêêtrice',
  'Laine-Douce',
  'Pompon',
  'Brioche',
  'Nuage',
  'Cotonnet',
  'Bouclette',
  'Pâquerette',
  'Gribouille',
  'Mousse',
  'Frisette',
  'Tartine',
  'Biscotte',
  'Praline',
  'Sirop',
  'Chaussette',
  'Grelot',
  'Bergamote',
  'Pistache',
  'Noisette',
  'Moumoute',
  'Galette',
  'Plume',
  'Trèfle',
  'Câlin',
  'Zéphyr',
  'Rillette',
  'Chamallow',
  'Bobine',
  'Guimauve',
  'Lulu',
  'Marmotte',
  'Pelote',
  'Tricot',
  'Mistral',
  'Bêêlzébuth',
  'Myrtille',
  'Crumble'
];
const WNAMES = [
  'Croc',
  'Griffe',
  'Malandrin',
  'Ombre',
  'Hurle-Lune',
  'Grisou',
  'Fauve',
  'Rictus',
  'Mâchoire',
  'Sombre',
  'Cendre',
  'Ronce',
  'Brume',
  'Sabre'
];
const used = {};
const newName = list => {
  const n = pick(list);
  used[n] = (used[n] || 0) + 1;
  return used[n] > 1 ? n + ' ' + used[n] : n;
};
const COLDEF = [
  { name: 'Prés-Salés', ui: '#e8a33d', tint: '#fff6e3' },
  { name: 'Combe-Laineuse', ui: '#3d9ad9', tint: '#e8f0ff' },
  { name: 'Mont-Bêlant', ui: '#d9577a', tint: '#ffe8ee' }
];
const DENDEF = ['Ronces-Noires', 'Croc-de-Lune'];
const RES = ['bois', 'pierre', 'laine', 'foin'];
const HOMER = 0.11,
  COS_HOME = Math.cos(HOMER),
  COS_PER = Math.cos(0.3),
  COS_EAT = Math.cos(0.03),
  COS_HIT = Math.cos(0.03),
  COLCAP = 36;
const PR_BASE = 0.12,
  PR_PAL = 0.18,
  PR_MUR = 0.21;
const LR = 0.6,
  TEMP = 0.28;
const BLD = {
  maison: { n: 'Maison', pl: 'Maisons', cost: { bois: 10 }, work: 12, d: '+4 places pour les agneaux' },
  palissade: {
    n: 'Palissade',
    pl: 'Palissades',
    cost: { bois: 25 },
    work: 25,
    d: 'Élargit l’abri. Les loups ne la franchissent pas, mais un siège peut l’abattre.'
  },
  tour: {
    n: 'Tour de guet',
    pl: 'Tours',
    cost: { bois: 15, pierre: 10 },
    work: 20,
    d: 'Repère les loups de loin et en effraie les isolés.'
  },
  marche: {
    n: 'Marché',
    pl: 'Marchés',
    cost: { bois: 20, pierre: 10 },
    work: 20,
    d: 'Permet d’envoyer des marchands chez les autres colonies.'
  },
  muraille: { n: 'Muraille', pl: 'Murailles', cost: { pierre: 40 }, work: 40, d: 'Abri large et infranchissable, même en cas de siège.' },
  grenier: { n: 'Grenier', pl: 'Greniers', cost: { bois: 20 }, work: 18, d: '+40 bottes de foin en réserve, et le foin ne pourrit plus.' },
  entrepot: {
    n: 'Entrepôt',
    pl: 'Entrepôts',
    cost: { bois: 15, pierre: 5 },
    work: 18,
    d: '+40 places pour le bois, la pierre et la laine.'
  },
  puits: {
    n: 'Puits',
    pl: 'Puits',
    cost: { pierre: 12 },
    work: 14,
    d: "L'herbe autour du village ne sèche plus l'été, le champ pousse plus vite."
  },
  moulin: { n: 'Moulin', pl: 'Moulins', cost: { bois: 20, pierre: 15 }, work: 25, d: 'Chaque récolte du champ donne moitié plus de foin.' },
  autel: {
    n: 'Autel',
    pl: 'Autels',
    cost: { pierre: 15, laine: 4 },
    work: 20,
    d: 'La colonie vous offre sa laine : de la foi et de la ferveur en échange.'
  },
  arene: {
    n: 'Arène des béliers',
    pl: 'Arènes',
    cost: { bois: 15, pierre: 10 },
    work: 20,
    d: 'Les béliers s’y entraînent : chaque mouton encaisse un coup de plus.'
  },
  jardin: { n: 'Jardin de trèfles', pl: 'Jardins', cost: { bois: 10 }, work: 12, d: "L'herbe fleurit en permanence autour de la bergerie." }
};
const RING_BLD = ['palissade', 'muraille'];
const capR = (c, r) => (r === 'foin' ? 25 + 40 * c.bld.grenier : 30 + 40 * c.bld.entrepot);
const winterNeed = c => Math.ceil(c.pop * 1.3);
const WAYS = {
  agr: {
    n: 'Bélier',
    v: 'Voie du Bélier',
    adj: 'agressive',
    c: '#e0452f',
    ic: 'horns',
    d: 'Charger, monter la garde, chasser les nuisibles : la force du troupeau.'
  },
  pac: {
    n: 'Laine',
    v: 'Voie de la Laine',
    adj: 'pacifique',
    c: '#3fa24a',
    ic: 'grass',
    d: 'Brouter, nager, rentrer, fuir : vivre avec la nature… et avec les loups.'
  },
  coo: {
    n: 'Troupeau',
    v: 'Voie du Troupeau',
    adj: 'coopérative',
    c: '#3d7fd9',
    ic: 'hammer',
    d: 'Bois, pierre, foin, chantiers, troc : bâtir ensemble.'
  }
};
const WAYK = ['agr', 'pac', 'coo'],
  WAY_AT = [8, 20, 35, 55];
const wayOf = a => (a === 6 || a === 11 ? 'agr' : a >= 1 && a <= 4 ? 'pac' : a >= 5 ? 'coo' : null);
const TECHS = [
  { id: 'bois', n: 'Bûcheronnage', way: null, d: 'Action : couper du bois.' },
  { id: 'tonte', n: 'Tonte', way: null, d: 'Les moutons à la bergerie la nuit produisent de la laine.' },
  {
    id: 'cornes',
    n: 'Cornes',
    way: 'agr',
    tier: 0,
    d: 'Il faut un mouton de moins pour repousser un loup, et ils chargent les lapins qui pillent les prés.'
  },
  { id: 'vigilance', n: 'Vigilance', way: 'agr', tier: 1, d: 'Action : monter la garde. Les bâtisseurs peuvent dresser une tour de guet.' },
  { id: 'phalange', n: 'Phalange', way: 'agr', tier: 2, d: 'Les gardes comptent double et chaque charge frappe deux fois.' },
  {
    id: 'regne',
    n: 'Règne du Bélier',
    way: 'agr',
    tier: 3,
    doct: 1,
    d: 'Doctrine. Les loups fuient le territoire à vue, une charge les tue net et la tanière la plus proche dépérit.'
  },
  { id: 'transhumance', n: 'Transhumance', way: 'pac', tier: 0, d: "L'herbe nourrit moitié plus et repousse vite autour de la bergerie." },
  { id: 'nage', n: 'Nage', way: 'pac', tier: 1, d: "Ils nagent sans se fatiguer : plus de noyades, l'eau devient un refuge." },
  { id: 'discretion', n: 'Discrétion', way: 'pac', tier: 2, d: 'Les loups les flairent deux fois moins loin.' },
  {
    id: 'paix',
    n: 'Paix des Prés',
    way: 'pac',
    tier: 3,
    doct: 1,
    d: 'Doctrine. Les loups calmes près du troupeau s’apprivoisent tout seuls, et chaque bénédiction compte une fois et demie.'
  },
  {
    id: 'entraide',
    n: 'Entraide',
    way: 'coo',
    tier: 0,
    d: 'Les chantiers avancent moitié plus vite et chaque porteur ramène un morceau de plus.'
  },
  { id: 'metiers', n: 'Métiers', way: 'coo', tier: 1, d: 'Les spécialistes progressent deux fois plus vite et portent plus.' },
  { id: 'troc', n: 'Troc', way: 'coo', tier: 2, d: 'Action : commercer. Marché.' },
  {
    id: 'cite',
    n: 'Cité',
    way: 'coo',
    tier: 3,
    doct: 1,
    d: 'Doctrine. Maçonnerie (muraille), +6 places, et chaque échange rapporte double.'
  },
  {
    id: 'charpente',
    n: 'Charpente',
    way: null,
    disc: 1,
    d: 'Action : construire. Maisons, palissade, grenier…',
    cond: 'Bois rapporté à la bergerie',
    prog: c => [c.prac[7], 8]
  },
  {
    id: 'pierre',
    n: 'Taille de pierre',
    way: null,
    disc: 1,
    d: 'Action : tailler la pierre. Entrepôt, puits, autel, tour…',
    cond: 'Bois rapporté',
    prog: c => [c.prac[7], 15]
  },
  {
    id: 'commerce',
    n: 'Commerce',
    way: null,
    disc: 1,
    d: 'Appris des cochons : commercer devient une habitude (même sans Troc), le marché devient possible et chaque échange rapporte double.',
    cond: 'Échanges avec les cochons',
    prog: c => [c.pigTrades || 0, 4]
  },
  {
    id: 'mefiance',
    n: 'Méfiance',
    way: null,
    disc: 1,
    d: 'Une fausse Mère-Grand ne trompe plus le troupeau : les loups déguisés sont reconnus et fuis.',
    cond: 'Fausses Mère-Grand démasquées (foudre) ou subies',
    prog: c => [c.disgK || 0, 2]
  },
  {
    id: 'epouv',
    n: 'Épouvantail',
    way: null,
    disc: 1,
    d: 'Des épouvantails gardent la bergerie et le champ : les corbeaux qui s’y posent repartent vite.',
    cond: 'Corbeaux chassés du foin ou du champ',
    prog: c => [c.crowK || 0, 8]
  },
  {
    id: 'irrig',
    n: 'Irrigation',
    way: null,
    disc: 1,
    d: 'Appris des castors : des rigoles amènent l’eau, le champ pousse 40 % plus vite.',
    cond: 'Moutons au bord de l’étang des castors',
    prog: c => [Math.floor((c.damT || 0) / 5), 12]
  },
  {
    id: 'agri',
    n: 'Agriculture',
    way: null,
    disc: 1,
    d: 'Action : semer et faucher. La colonie cultive un champ sur une terre fertile.',
    cond: 'Blé sauvage brouté',
    prog: c => [Math.floor(c.wheatEat || 0), 5]
  }
];
const wayTier = (c, k) => {
  let n = 0;
  for (const t of TECHS) if (t.way === k && c.tech.has(t.id)) n++;
  return n;
};
const nNodes = c => {
  let n = 0;
  for (const t of TECHS) if (t.way && c.tech.has(t.id)) n++;
  return n;
};
const wayProg = (c, k) => {
  const n = wayTier(c, k);
  if (n >= 4) return 1;
  const a = n ? WAY_AT[n - 1] : 0;
  return clamp((c.way[k] - a) / (WAY_AT[n] - a), 0, 1);
};
function wayXP(c, k, v) {
  if (!c || !k || !c.way) return;
  const fl = WAY_AT[wayTier(c, k) - 1] || 0;
  c.way[k] = Math.min(80, Math.max(fl, c.way[k] + v));
}
const ERAS = [
  {
    n: 'Clan',
    g: [
      ['pop', 8],
      ['nodes', 1]
    ]
  },
  {
    n: 'Hameau',
    g: [
      ['pop', 11],
      ['nodes', 3]
    ]
  },
  { n: 'Village', g: [['pop', 14], ['doct']] },
  { n: 'Doctrine', g: [['pop', 18], ['feat']] }
];
const DOCT_ERA = { agr: 'Horde des Béliers', pac: 'Sanctuaire', coo: 'Cité' },
  LEG_ERA = { agr: 'Légende du Bélier', pac: 'Éden laineux', coo: 'Cité accomplie' };
const eraName = (c, i = c.era) => (i < 3 ? ERAS[i].n : i === 3 ? DOCT_ERA[c.doct] || 'Doctrine' : LEG_ERA[c.doct] || 'Légende');
const DEN_ST = ['Tanière', 'Meute', 'Village de loups', 'Horde'],
  DEN_AT = [0, 3, 8, 15],
  DEN_MAX = [1, 2, 3, 5];
const WTECH = [
  { n: 'Chasse en meute', st: 1, d: 'Action : chasser en meute. Chaque loup de plus oblige le troupeau à charger plus nombreux.' },
  { n: 'Embuscade', st: 2, d: 'Action : se cacher près des arbres et des rochers où travaillent les moutons.' },
  { n: 'Siège', st: 3, d: 'Action : assiéger. La nuit, franchit les simples clôtures et abat les palissades.' }
];
let allowed = null;
const TOOLS = [
  {
    id: 'look',
    g: '',
    n: 'Observer',
    c: 0,
    r: 0,
    h: "Cliquez un mouton, un loup, un cochon ou un animal : ce qu'il fait, ce qu'il veut, ses amours."
  },
  {
    id: 'bless',
    g: 'div',
    n: 'Bénir',
    c: 10,
    r: 0.28,
    quick: 0.14,
    h: "Maintenez le clic ou le doigt : le cercle grandit et le Ralenti divin s’active, relâchez à la taille voulue (plus grand = plus cher). Récompense tous les témoins du cercle, loups compris : chacun renforce ce qu'il vient de faire ou de voir, et la colonie avance sur la voie de ce geste."
  },
  {
    id: 'bolt',
    g: 'div',
    n: 'Punir',
    c: 15,
    r: 0.28,
    quick: 0.14,
    h: "Maintenez pour régler la taille du cercle. La foudre punit tous les témoins du cercle : chacun regrette ce qu'il vient de faire, et la colonie recule sur la voie de ce geste. Elle tue au point d'impact, loups compris."
  }
];

let keepTool = false;
addEventListener('keydown', e => {
  if (e.key === 'Shift') keepTool = true;
});
addEventListener('keyup', e => {
  if (e.key === 'Shift') keepTool = false;
});
addEventListener('blur', () => {
  keepTool = false;
});
let heureDuMonde = 0,
  czDayK = 0.375; /* horloge du ciel : plus lente en Contemplation (une journée de 4 min) */
const clk = () => (mode === 'cozy' ? heureDuMonde : T);
let T = 0,
  foi = 60,
  speed = 1,
  enPause = true,
  commence = false,
  outil = 'look';
const TUNE = { smell: 1, cost: 1, rite: 4, reward: 1, hunger: 1, rival: 1 };
const freshStats = () => ({
  gain: 0,
  spent: 0,
  prayOk: 0,
  prayKo: 0,
  samples: [],
  grassUses: 0,
  decoyPops: 0,
  blessN: 0,
  lastLesson: null,
  dogs: 0,
  tameN: 0
});
const compteurs = freshStats();
const rival = { foi: 0, cd: 60 };
let mode = 'sandbox',
  scen = null,
  tutoS = null,
  bgFresh = true,
  cine = null;
let soils = [],
  fires = [],
  lapins = [],
  averses = [],
  chiens = [],
  moutons = [],
  loups = [],
  herbes = [],
  arbres = [],
  rochers = [],
  colonies = [],
  tanieres = [],
  effects = [],
  logs = [];
let baits = [],
  decoys = [],
  prophete = null,
  preachT = 12,
  slowmo = false,
  kbdMode = false;
let choisi = null,
  follow = false,
  nextGrass = 0,
  sec = 0,
  slow = 0,
  sid = 0,
  treeTab = 0;
