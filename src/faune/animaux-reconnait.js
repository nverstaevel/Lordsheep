/* ================= v104 : des animaux qu'on reconnaît =================
   Un nom ne suffit pas : chacun a maintenant son rythme, ses amis et son histoire. Le patient s'attarde, le joueur ne tient pas en place ; ceux qui se croisent souvent finissent par être amis ;
   et tout ce que la planète sait raconter s'écrit dans la vie de celui à qui c'est arrivé. */
MEF.push(
  { k: 'sheep', e: '🐑', n: ['bélier', 'brebis', 'agneau'], v: 12, L: () => betes.flock.filter(s => !s.lamb && !s.petit).slice(0, 4) },
  {
    k: 'deer',
    e: '🦌',
    n: ['cerf', 'biche', 'faon'],
    v: 14,
    L: () => contemplation.walkers.filter(e => e.kind === 'deer' && !e.fa).slice(0, 4)
  },
  { k: 'macaque', e: '🐒', n: ['macaque', 'macaque', 'petit macaque'], v: 20, L: () => natureDesPays.K },
  {
    k: 'macareux',
    e: '🐧',
    n: ['macareux', 'macareux', 'petit macareux'],
    v: 20,
    L: () => (bordDeMer.on ? bordDeMer.M.filter(m => !m.pe).slice(0, 4) : [])
  }
);
for (const f of MEF) MEI[f.k] = f;
class ReconnaissanceAnimaux extends Systeme {
  t = 0;
  n = 0;
  id = null;
  w = new Map();
  pt = 0;
  tr = 0;
  fid = null;

  constructor() {
    super('VL');
  }

  recommencer() {
    this.w.clear();
    this.t = 3;
  }

  vivre(dt) {
    if (!memoireDePlanete.on || relief.play) return;
    for (const e of memoireDePlanete.P.values())
      if (e.me && typeof e.t === 'number' && e.t > 0.6 && e.t < 200 && !(e.u < 1)) e.t -= dt * VLT[e.me.c];
    if ((this.t -= dt) <= 0) {
      this.t = 3;
      this.amis();
    }
    const o = confortDeVue.fol && memoireDePlanete.P.get(confortDeVue.fol.p),
      id = o && o.me ? o.me.id : null;
    if (id !== this.fid) {
      this.fid = id;
      this.pt = 9;
    } else if (id !== null && (this.pt -= dt) <= 0) {
      this.pt = rnd(26, 44);
      if (!contemplation.noteQ.length) contemplation.noteQ.push(`${o.me.n} ${vlPensee(o.me)}`);
    }
  }

  dessiner() {
    const b = $('czVieB'),
      o = confortDeVue.fol && memoireDePlanete.on && memoireDePlanete.P.get(confortDeVue.fol.p),
      id = o && o.me && !$('czFol').hidden ? o.me.id : null;
    if (b._i !== id) {
      b._i = id;
      b.hidden = id === null;
      if (id !== null) geRond(b, o.me.fav ? '♥️' : '📖', 'La vie ' + avecDe(o.me.n));
    }
  }

  /* ce qui arrive près de quelqu'un lui arrive */
  evenement(k, p) {
    if (!memoireDePlanete.on || !p || relief.play || !isFinite(p.x)) return;
    const B = PAGES_DU_CARNET['s_' + k];
    if (!B) return;
    let b = null,
      bd = 0.0095;
    for (const e of memoireDePlanete.P.values()) {
      if (!e.me) continue;
      const d = Sphere.distance(e.p, p);
      if (d < bd) {
        bd = d;
        b = e;
      }
    }
    if (!b) return;
    const i = b.me;
    if (histoires.on && b === histoires.e && !histoires.ev.includes(k) && histoires.ev.length < 3) histoires.ev.push(k);
    i.H = i.H || [];
    const h = i.H.find(h => h.k === k);
    if (h) {
      h.n = (h.n || 1) + 1;
      return;
    }
    i.H.push({ a: memoireDePlanete.m.an, s: ecosysteme.si, k, q: [Math.round(p.x * 1e3), Math.round(p.y * 1e3), Math.round(p.z * 1e3)] });
    if (i.H.length > 16) i.H.splice(1, 1);
    memoireDePlanete.sale = 1;
    this.n++;
    if (i.fav && contemplation.noteQ.length < 2) contemplation.noteQ.push(`♥ ${i.n} : ${B[2].toLowerCase()}`);
  }

  /* on se croise, on se recroise */
  amis() {
    const L = [...memoireDePlanete.P.values()].filter(e => e.me && e.me.mo === undefined);
    for (let a = 0; a < L.length; a++)
      for (let b = a + 1; b < L.length; b++) {
        const A = L[a],
          B = L[b],
          i = A.me,
          j = B.me;
        if (
          (i.k !== j.k && (VLXE.has(i.k) || VLXE.has(j.k))) ||
          i.me === j.id ||
          j.me === i.id ||
          (i.am && i.am.length > 1) ||
          (j.am && j.am.length > 1) ||
          (i.am && i.am.includes(j.id))
        )
          continue;
        if (A.p.dot(B.p) < (i.k === j.k ? 0.9998 : 0.9985)) continue;
        const c = i.id < j.id ? i.id + '.' + j.id : j.id + '.' + i.id,
          n = (this.w.get(c) || 0) + 1;
        this.w.set(c, n);
        if (n < (i.k === j.k ? 40 : 14)) continue;
        (i.am = i.am || []).push(j.id);
        (j.am = j.am || []).push(i.id);
        this.w.delete(c);
        const q = _bm1.copy(A.p).add(B.p).normalize().clone();
        memoireDePlanete.noter('🤝', `${i.n} et ${j.n} sont souvent vu${i.s === 'f' && j.s === 'f' ? 'e' : ''}s ensemble.`, i);
        contemplation.evenement('amitie', q);
        Carnet.remarquer('amitie', q);
      }
  }

  ouvrir(id) {
    const i = vlVia(id);
    if (!i) return;
    this.id = id;
    memoireDePlanete.relier();
    const m = memoireDePlanete.m,
      f = i.s === 'f',
      viv = i.mo === undefined,
      lien = j => (j ? (j.mo === undefined ? `<button class="vll" data-v="${j.id}">${enTexteSur(j.n)}</button>` : enTexteSur(j.n)) : null),
      pa = i.me && vlVia(i.me),
      en = m.A.filter(j => j.me === i.id),
      am = (i.am || []).map(vlVia).filter(Boolean),
      H = [];
    $('czvT').textContent = `${MEI[i.k].e} ${i.n}`;
    $('czvN').textContent =
      `${cap(meMot(i))}, ${memoireDePlanete.vieillir(i) < 1 ? `né${meE(i)} cette année` : meAns(memoireDePlanete.vieillir(i))}${viv ? '' : `, endormi${meE(i)} la ${enOrdinal(i.mo)} année`}. ${cap(MEC[i.c][f ? 1 : 0])} : ${(f ? VLCf : VLX)[i.c]}.`;
    const L = [];
    if (pa) L.push(`Petit${meE(i)} de ${lien(pa)}.`);
    if (en.length) L.push(`${en.length > 1 ? 'Ses petits' : 'Son petit'} : ${en.map(lien).join(', ')}.`);
    if (am.length) L.push(`Souvent vu${meE(i)} avec ${am.map(j => lien(j) + ' ' + MEI[j.k].e).join(' et ')}.`);
    if (i.vu) L.push(`Vous l’avez suivi${meE(i)} ${i.vu} fois.`);
    $('czvL').innerHTML = insecable(lnHtml(i) + uneFamille.page(i) + crHtml(i) + L.map(x => `<p>${x}</p>`).join(''));
    if (i.ne > 0) H.push([i.ne, -1, '🌱', pa ? 'Naissance, un matin' : 'Arrivée sur la planète', 1]);
    for (const h of i.H || []) {
      const B = PAGES_DU_CARNET['s_' + h.k];
      if (B) H.push([h.a, h.s, B[1], B[2], h.n || 1]);
    }
    for (const j of en) if (j.ne > 0) H.push([j.ne, 0, '🍼', `Naissance ${avecDe(j.n)}`, 1]);
    if (!viv) H.push([i.mo, 9, '🍂', `S’est endormi${meE(i)}`, 1]);
    H.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    $('czvH').innerHTML =
      jrHtml(i) +
      '<h4 class="bkh">Sa vie, jusqu’ici</h4>' +
      (H.length
        ? H.map(
            h =>
              `<p><i>${h[2]}</i>${enTexteSur(h[3])}${h[4] > 1 ? ` <small>${h[4] > 99 ? 'très souvent' : h[4] + ' fois'}</small>` : ''} <small>${enOrdinal(h[0])} année${h[1] >= 0 && h[1] < 4 ? ', ' + ['printemps', 'été', 'automne', 'hiver'][h[1]] : ''}</small></p>`
          ).join('')
        : `<p><i>🌍</i>${i.s === 'f' ? 'Elle' : 'Il'} était là avant votre première visite. La suite s’écrit ici, au fur et à mesure.</p>`);
    $('czvF').textContent = i.fav ? `♥ Vous gardez un œil sur ${f ? 'elle' : 'lui'}` : '♡ Garder un œil';
    $('czvF').setAttribute('aria-pressed', !!i.fav);
    $('czvF').hidden = !viv;
    $('czvV').hidden = $('czvJ').hidden = !vlVif(id);
    $('czvC').hidden = !(i.V && i.V.length) && !vlVif(id);
    $('czVie').hidden = false;
    $('czvX').focus();
  }
}
const reconnaissanceAnimaux = new ReconnaissanceAnimaux();
const vlVia = i => memoireDePlanete.m && memoireDePlanete.m.A.find(a => a.id === i),
  vlVif = id => {
    for (const e of memoireDePlanete.P.values()) if (e.me && e.me.id === id) return e;
    return null;
  };
/* le tempo de chacun : combien de temps il s'attarde (curieux, prudent, gourmand, rêveur, têtu, joueur, calme, matinal, frileux, bavard, patient, distrait) */
const VLT = [0.22, 0.1, -0.12, -0.24, -0.16, 0.34, -0.22, 0.14, 0, 0.18, -0.28, -0.1, -0.14, 0.02];
const VLX = [
    'va toujours voir ce qu’il y a derrière',
    'regarde deux fois avant de traverser',
    'ne quitte jamais un repas le premier',
    'regarde souvent les nuages',
    'passe là où il a décidé de passer',
    'ne tient pas en place',
    'ne se presse pour personne',
    'est debout avant les autres',
    'cherche toujours le coin au soleil',
    'commente tout',
    'peut attendre toute une saison',
    'oublie parfois ce qu’il était venu faire',
    'aime être un peu à l’écart',
    'ne s’éloigne jamais longtemps de son ami'
  ],
  VLCf = VLX.map(s => s.replace(/\bil\b/g, 'elle').replace('le premier', 'la première'));
const VLP = [
  ['a vu bouger quelque chose. Il faut aller voir', 'se demande ce que vous regardez', 'connaît déjà ce buisson. Sauf le dessous'],
  ['compte les sorties', 'écoute encore une fois, pour être sûr', 'préfère le chemin le plus long'],
  ['pense au repas d’avant', 'pense au repas d’après', 'trouve que ça sent bon par ici'],
  ['a perdu un nuage de vue', 'n’est pas tout à fait là', 'écoute quelque chose que personne n’entend'],
  ['a dit par ici. Ce sera par ici', 'a déjà essayé. Il faut réessayer', 'ne s’est pas trompé de chemin. C’est le chemin'],
  ['cherche quelqu’un à embêter', 'a trouvé un bâton. C’est un bon jour', 'fait la course. Personne n’est au courant'],
  ['ne fait rien, et le fait bien', 'laisse passer le vent d’abord', 'a tout son temps, et un peu du vôtre'],
  ['a déjà vécu une journée entière', 'attend que les autres se lèvent', 'a vu le soleil avant tout le monde'],
  ['sait où le soleil tombera dans une heure', 'n’aime pas beaucoup l’ombre des nuages', 'se souvient de l’été'],
  ['a quelque chose à raconter', 'raconte la même histoire, en mieux', 'se tait. C’est rare, profitez-en'],
  ['attend. On ne sait pas quoi, mais ça viendra', 'a vu passer trois saisons sans bouger une oreille', 'laisse les choses arriver'],
  ['était venu pour quelque chose', 'a changé d’avis en route', 'vient de retrouver ce qu’il ne cherchait plus'],
  ['a trouvé un endroit sans personne', 'entend les autres de loin. C’est la bonne distance', 'aime bien être un, parfois'],
  ['cherche son ami des yeux', 'garde une place à côté de lui', 'pense à quelqu’un']
];
const vlPensee = i => {
    const s = pick(VLP[i.c]);
    return i.s === 'f'
      ? s
          .replace(/\bsûr\b/, 'sûre')
          .replace('trompé', 'trompée')
          .replace('était venu ', 'était venue ')
          .replace('qu’il ne', 'qu’elle ne')
      : s;
  },
  VLXE = new Set(['wolf', 'fox', 'bear', 'jaguar', 'loupblanc', 'renardpolaire', 'harfang']);

/* ---------- la page d'une vie ---------- */

const fermerUneVie = () => {
  $('czVie').hidden = true;
  if (!$('czJou').hidden) $('czjX').focus();
};
$('czvX').addEventListener('click', fermerUneVie);
$('czvV').addEventListener('click', () => {
  const id = reconnaissanceAnimaux.id;
  $('czVie').hidden = true;
  memoireDePlanete.aller(id);
});
$('czvF').addEventListener('click', () => {
  const i = vlVia(reconnaissanceAnimaux.id);
  if (!i) return;
  i.fav = i.fav ? 0 : 1;
  memoireDePlanete.sale = 1;
  $('czVieB')._i = -1;
  reconnaissanceAnimaux.ouvrir(i.id);
  if (!$('czJou').hidden) {
    memoireDePlanete.ouvrir(true);
    $('czvF').focus();
  }
});
$('czVie').addEventListener('click', e => {
  if (e.target.id === 'czVie') return fermerUneVie();
  const b = e.target.closest('[data-v]');
  if (b) reconnaissanceAnimaux.ouvrir(+b.dataset.v);
});
$('czVieB').addEventListener('click', () => {
  if ($('czVieB')._i !== null) reconnaissanceAnimaux.ouvrir($('czVieB')._i);
});
reconnaissanceAnimaux.brancher();
