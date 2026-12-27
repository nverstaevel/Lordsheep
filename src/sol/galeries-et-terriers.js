const utC = $('ut'),
  utG = utC.getContext('2d'),
  largeurDuDessous = 1.75,
  hauteurDuDessous = 2.15,
  echelleDuDessous = 0.62,
  utB = document.createElement('canvas');

const UTT = {
  herbe: ['#6b4a2e', '#8a5f3a', '#a3764a', '#b08a62'],
  foret: ['#4f3826', '#745032', '#936a44', '#a88460'],
  sable: ['#c79a56', '#d8ae6a', '#e0bd80', '#cda878'],
  savane: ['#8a6234', '#ad7d44', '#c29358', '#c8a070'],
  jungle: ['#5a3420', '#8a4a2a', '#a85c36', '#b87a52'],
  rouge: ['#8a3a20', '#b0502c', '#c46a3c', '#cc8458'],
  mont: ['#5a5248', '#7a7064', '#938a7e', '#a8a298']
};
/* le relief de la surface, vu de profil */

const utPeut = p => ssOuvre(p);
function utOu(p) {
  const m0 = maPres(p);
  if (m0) return [m0.k, m0.p];
  const l = ssLieu(p);
  if (l) return [l, p];
  const n = vieDesFourmis.nests.find(n => Sphere.distance(n.p, p) < 0.032);
  if (n) return ['fourmi', n.p];
  if (alliances.on && alliances.B && Sphere.distance(alliances.B.home, p) < 0.045) return ['blaireau', alliances.B.home];
  let t = null,
    d = 0.024;
  for (const x of arbres)
    if (!x.dead && !x.sap && x.amt >= 1) {
      const a = Sphere.distance(x.p, p);
      if (a < d) {
        d = a;
        t = x;
      }
    }
  if (t) return ['racine', t.p];
  const r = lapins.find(r => r.alive && Sphere.distance(r.p, p) < 0.045);
  return r && ['herbe', 'foret'].includes(Planete.paysDuSousSol(p)) ? ['lapin', p] : [ssGenre(p), p];
}

/* ---------- le plan de chaque lieu ---------- */
/* un point sur une galerie (courbe) */
function utLe(P, e, t) {
  const a = P.N[e.a],
    b = P.N[e.b],
    mx = (a.x + b.x) / 2 + (b.y - a.y) * e.c * 3,
    my = (a.y + b.y) / 2 - (b.x - a.x) * e.c * 2,
    u = 1 - t;
  return [
    u * u * a.x + 2 * u * t * mx + t * t * b.x,
    u * u * a.y + 2 * u * t * my + t * t * b.y,
    Math.atan2(2 * u * (my - a.y) + 2 * t * (b.y - my), 2 * u * (mx - a.x) + 2 * t * (b.x - mx))
  ];
}

/* ---------- le fond : peint une fois par état de la saison ---------- */

/* ---------- les habitants, dessinés à chaque image ---------- */
const ovaleALEncre = (g, x, y, rx, ry, a, c, w = 0.006) => {
  g.beginPath();
  g.ellipse(x, y, rx, ry, a, 0, TAU);
  g.fillStyle = c;
  g.fill();
  if (w) {
    g.lineWidth = w;
    g.strokeStyle = ENCRE;
    g.stroke();
  }
};
function utLapin(g, x, y, s, c, dort, now, f) {
  const b = 1 + 0.035 * Math.sin(now * (dort ? 1.6 : 5) + x * 9),
    C = ['#c8a27a', '#a88a6c', '#e8dcc8'][c];
  g.save();
  g.translate(x, y);
  g.scale(f ? -s : s, s);
  if (dort) {
    ovaleALEncre(g, -0.012, 0, 0.052, 0.034 * b, 0, C);
    ovaleALEncre(g, -0.06, 0.012, 0.014, 0.013, 0, '#fff');
    ovaleALEncre(g, 0.035, -0.014, 0.024, 0.021, 0.2, C);
    ovaleALEncre(g, 0.008, -0.03, 0.026, 0.0085, 0.25, C);
    ovaleALEncre(g, 0.014, -0.022, 0.026, 0.0085, 0.12, C);
    g.beginPath();
    g.moveTo(0.036, -0.014);
    g.quadraticCurveTo(0.042, -0.009, 0.048, -0.014);
    g.lineWidth = 0.004;
    g.stroke();
    ovaleALEncre(g, 0.058, -0.01, 0.004, 0.003, 0, '#e08a8a', 0);
  } else {
    ovaleALEncre(g, -0.01, 0, 0.046, 0.031 * b, -0.1, C);
    ovaleALEncre(g, -0.055, 0.002, 0.014, 0.013, 0, '#fff');
    ovaleALEncre(g, 0.04, -0.026, 0.023, 0.02, 0, C);
    ovaleALEncre(g, 0.026, -0.06, 0.0085, 0.028, -0.25 + 0.08 * Math.sin(now * 3), C);
    ovaleALEncre(g, 0.04, -0.062, 0.0085, 0.028, 0.05 + 0.06 * Math.sin(now * 2.3), C);
    ovaleALEncre(g, 0.046, -0.03, 0.0045, 0.0055, 0, ENCRE, 0);
    ovaleALEncre(g, 0.062, -0.022, 0.004, 0.003, 0, '#e08a8a', 0);
    ovaleALEncre(g, 0.015, 0.028, 0.02, 0.008, 0, C);
  }
  g.restore();
}
function utFourmi(g, x, y, a, s, now, ch, pat) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  g.strokeStyle = '#241510';
  g.lineWidth = 0.0022;
  if (pat)
    for (let i = -1; i < 2; i++)
      for (const k of [1, -1]) {
        const w = 0.004 * Math.sin(now * 16 + i * 2 + k);
        g.beginPath();
        g.moveTo(i * 0.004, 0);
        g.lineTo(i * 0.009 + w, k * 0.009);
        g.stroke();
      }
  ovaleALEncre(g, -0.0115, 0, 0.0085, 0.0062, 0, '#5a2c1c', 0.002);
  ovaleALEncre(g, 0, 0, 0.0052, 0.0038, 0, '#7a3c24', 0.002);
  ovaleALEncre(g, 0.0095, 0, 0.0055, 0.005, 0, '#5a2c1c', 0.002);
  g.beginPath();
  g.moveTo(0.013, 0.002);
  g.lineTo(0.021, 0.006);
  g.moveTo(0.013, -0.002);
  g.lineTo(0.021, -0.006);
  g.stroke();
  if (ch) ovaleALEncre(g, 0.02, 0, ch === 1 ? 0.009 : 0.0085, 0.006, 0, ch === 1 ? '#d8a048' : ch === 2 ? '#fff6e0' : '#7cc04e', 0.0022);
  g.restore();
}

function utTaupe(g, x, y, a, now, dort, creuse) {
  g.save();
  g.translate(x, y);
  if (Math.cos(a) < 0) {
    g.scale(-1, 1);
    a = Math.PI - a;
  }
  g.rotate(a);
  const b = 1 + 0.04 * Math.sin(now * (dort ? 1.4 : 6)),
    p = creuse ? 0.012 * Math.sin(now * 14) : 0;
  ovaleALEncre(g, -0.06, 0.004, 0.012, 0.005, 0.3, '#c88a80');
  ovaleALEncre(g, 0, 0, 0.058, 0.036 * b, 0, '#3c3640');
  ovaleALEncre(g, 0.01, -0.012, 0.03, 0.011, 0, '#5a5262', 0);
  ovaleALEncre(g, 0.058, 0.006, 0.016, 0.0085, 0.1, '#e09a90');
  ovaleALEncre(g, 0.03 + p, 0.028, 0.02, 0.0105, 0.5 + p * 9, '#e8a498', 0.005);
  ovaleALEncre(g, -0.034 - p, 0.031, 0.015, 0.007, 0.1, '#e8a498', 0.005);
  g.lineWidth = 0.004;
  g.strokeStyle = ENCRE;
  g.beginPath();
  g.moveTo(0.034, -0.008);
  g.lineTo(0.041, -0.006);
  g.stroke();
  g.restore();
}
const UTTX = {
  ver: 'Un ver de terre. Il mange la terre, et il la rend meilleure',
  hanneton: 'Une larve de hanneton. Elle restera trois ans dans le noir',
  cigale: 'Une larve de cigale. Des années sous terre, pour un seul été de chant',
  cigalevide: 'La place de la cigale est vide. Écoutez les arbres',
  bulbe: 'Un bulbe. Le printemps, plié en quatre',
  loir: 'Le loir dort, la queue sur le nez, un battement de cœur toutes les dix secondes',
  crapaudt: 'Un crapaud, enterré jusqu’au dégel',
  truffe: 'Une truffe. L’arbre et elle ont un accord',
  graine: 'Une graine oubliée. Elle attend son moment',
  taupe: 'La taupe fait sa ronde. Elle nage dans la terre',
  taupedort: 'La taupe dort debout, quelques heures, trois fois par jour',
  lap: 'Les lapins dorment serrés',
  lapp: 'Des lapereaux. Ils n’ont encore jamais vu le ciel',
  lapm: 'Quelqu’un rentre',
  blai: 'Le blaireau dort sur son foin. Il le change souvent',
  reine: 'La reine. Tout le monde ici est de sa famille',
  fo: 'Une ouvrière, en route',
  foh: 'L’hiver, elles se serrent au plus profond. La reine est au milieu',
  graines: 'Le grenier. Tout ce qui tient dans une mandibule y passe',
  larves: 'La nurserie. On les déplace vers la chaleur, selon l’heure',
  oeufs: 'Les œufs du jour',
  my: 'Les fils des champignons. Les arbres se parlent, et se prêtent du sucre',
  nape: 'L’eau de la pluie, descendue goutte à goutte. Elle ressortira en source',
  garde: 'Le garde-manger de la taupe. Mieux vaut ne pas être un ver',
  caillou: 'Un caillou. Il remonte d’un cheveu chaque hiver'
};

/* ---------- descendre, remonter, se déplacer ---------- */

addEventListener(
  'keydown',
  e => {
    if (e.key === 'Escape' && sousLaTerre.on && !document.querySelector('.czov:not([hidden])')) {
      e.stopImmediatePropagation();
      e.preventDefault();
      sousLaTerre.sortir();
    }
  },
  true
);
sousLaTerre.brancher();
