/* ================= v234 : on les reconnaît de loin =================
   Le caractère n'était visible qu'à l'arrêt. Maintenant il est dans le pas : le rêveur traîne, le curieux allonge le cou, le prudent avance par petits bouts et se retourne,
   le solitaire marche au bord du troupeau, le tendre au milieu, épaule contre épaule. */
class ReconnaitreDeLoin {
  W = new Map();
  n = 0;

  aleatoire(e, W, th) {
    if (th || !caracteres.on) return W;
    const n = motDeCaractere(e),
      c = n && CRV[n];
    if (!c || !W.rR) return W;
    let M = this.W.get(W);
    if (!M) this.W.set(W, (M = {}));
    return M[n] || (M[n] = Object.assign({}, W, { rR: W.rR * c[1], coh: W.coh * c[2] }));
  }
}
const reconnaitreDeLoin = new ReconnaitreDeLoin();
/* v l'allure, rR l'espace autour de soi, coh l'envie d'être avec les autres, room jusqu'où l'on s'éloigne */
const CRV = {
  curieux: [1.16, 1.1, 0.8, 1.5],
  prudent: [1, 0.85, 1.7, 0.8],
  gourmand: [0.94, 1, 1, 1.1],
  reveur: [0.78, 1.15, 0.7, 1.5],
  tetu: [1.02, 1, 0.8, 1.1],
  joueur: [1.2, 0.95, 1.1, 1.2],
  calme: [0.86, 1, 1, 1],
  matinal: [1.08, 1, 1, 1],
  frileux: [1, 0.74, 1.9, 0.75],
  bavard: [1.05, 0.9, 1.4, 0.9],
  patient: [0.88, 1, 1, 1],
  distrait: [0.94, 1.05, 0.6, 1.5],
  solitaire: [0.96, 1.75, 0.2, 2.3],
  tendre: [0.98, 0.72, 1.9, 0.75]
};

function crPas(e, v) {
  if (v > 0.024 || e.al > 0 || e.run > 0 || e.st === 'flee') return v;
  const n = caracteres.on && motDeCaractere(e),
    c = n && CRV[n];
  if (!c) return v;
  const t = caracteres.t + (e.me.id || 0) * 3.7;
  if (n === 'prudent') return v * (0.32 + 1.15 * Sphere.adoucir(-0.35, 0.25, Math.sin(t * 1.05)));
  if (n === 'distrait') return v * (0.62 + 0.5 * Sphere.adoucir(-0.6, 0.1, Math.sin(t * 0.55)));
  return v * c[0];
}
/* en marchant : le port de tête, le regard */
function crMarche(e, r, q) {
  const n = motDeCaractere(e);
  if (
    !n ||
    !caracteres.on ||
    r.a < 0.12 ||
    (q.f || 0) > 0.5 ||
    q.g > 0.3 ||
    e.run > 0 ||
    e.al > 0 ||
    e.st === 'flee' ||
    (q.h || 0) > 0.7 ||
    e.vp.dot(contemplation.vc) < 0.86
  )
    return q;
  const t = caracteres.t + (r.cp ?? (r.cp = Math.random() * 40)),
    o = Object.assign({}, q),
    h = q.h || 0;
  if (n === 'prudent') {
    const u = Math.sin(t * 1.05);
    o.h = h - 0.34;
    if (u < -0.1) o.y = 1.2 * Math.sin(Math.floor((t * 1.05 + 0.5) / TAU) * 2.4 + 1) > 0 ? 1.1 : -1.1;
  } else if (n === 'curieux') {
    o.h = h + 0.16;
    o.y = (q.y || 0) + 0.42 * Math.sin(t * 1.4);
  } else if (n === 'joueur') {
    o.h = h - 0.1 + 0.22 * Math.sin(r.ph);
    o.y = 0.3 * Math.sin(t * 2.2);
  } else if (n === 'reveur') {
    o.h = h - 0.24;
    o.y = 0.34 * Math.sin(t * 0.33);
  } else if (n === 'tetu') {
    o.h = h + 0.26;
    o.y = 0;
  } else if (n === 'solitaire') {
    o.h = h + 0.2;
    o.y = (q.y || 0) * 0.3;
  } else if (n === 'gourmand') {
    if (Math.sin(t * 0.8) > 0.3) o.h = h + 0.62;
  } else if (n === 'matinal') o.h = h - 0.2;
  else if (n === 'frileux') {
    o.h = h + 0.22;
    r.ps = r.ps || 0;
  } else if (n === 'distrait') {
    if (Math.sin(t * 0.55) < -0.2) {
      o.h = h - 0.15;
      o.y = 1 * Math.sign(Math.sin(t * 0.27));
    }
  } else if (n === 'tendre' || n === 'bavard') {
    const a = r.crA && !r.crA.dead && Sphere.distance(r.crA.p, e.p) < 0.16 ? r.crA : null;
    if ((r.crT = (r.crT || 0) - czImDt) <= 0) {
      r.crT = 2.5;
      r.crA = Sphere.plusProche(
        memoireDePlanete.P.values ? [...memoireDePlanete.P.values()].filter(x => x !== e && x.me && x.me.k === e.me.k) : [],
        e.p,
        0.14,
        () => true
      );
    }
    if (a) {
      caCote(e, a, o, t, 0.55);
      if (n === 'bavard' && t % 5 < 0.8) o.h = h - 0.4;
    }
  }
  return o;
}
/* dans sa page : à quoi on le reconnaît */
const CRD = {
  curieux: 'il marche le cou tendu, et regarde des deux côtés',
  prudent: 'il avance par petits bouts, et se retourne',
  gourmand: 'il attrape une bouchée en marchant',
  reveur: 'il traîne derrière, la tête haute',
  tetu: 'tête basse, tout droit',
  joueur: 'il rebondit en marchant',
  calme: 'il ne presse jamais le pas',
  matinal: 'il part devant, la tête haute',
  frileux: 'il est toujours collé à quelqu’un',
  bavard: 'il parle à son voisin en marchant',
  patient: 'il prend son temps',
  distrait: 'il ralentit sans raison, et regarde ailleurs',
  solitaire: 'il marche au bord des autres, un peu à l’écart',
  tendre: 'il marche au milieu, épaule contre épaule'
};
const crHtml = i => {
  const n = CAN[i.c],
    t = CRD[n];
  return t && i.mo === undefined
    ? `<p>De loin, on ${i.s === 'f' ? 'la' : 'le'} reconnaît : ${i.s === 'f' ? t.replace(/\bil\b/g, 'elle').replace('collé', 'collée') : t}.</p>`
    : '';
};
