/* ================= v278 : des aubes toutes différentes =================
   Le soir garde la mémoire du jour ; l'aube, elle, n'en a pas. Nacre, pêche, citron, framboise, ardoise ou givre : jamais deux fois la même de suite. */
const AUBK = ['nacre', 'peche', 'citron', 'framboise', 'ardoise', 'tilleul'];
Object.assign(TYPES_DE_SOIR, {
  nacre: ['#fdeee6', '#d3cfee', '#7f9cd0'],
  peche: ['#ffdcae', '#ffae92', '#8f97d8'],
  citron: ['#fff4b4', '#e6dcae', '#79aac8'],
  framboise: ['#ffa79c', '#cf6694', '#4a3e8a'],
  ardoise: ['#f1e2d2', '#a7b2c4', '#64778f'],
  tilleul: ['#fbf3c2', '#bfe0b8', '#5f9fb8'],
  givre: ['#f3f6ff', '#bcd2f4', '#7a9ade']
});
const aubH = j =>
  Math.floor((Math.abs(Math.sin(j * 47.853 + (memoireDePlanete.m ? memoireDePlanete.m.seed % 71 : 2)) * 24634.6345) % 1) * AUBK.length);
function aubType() {
  if (couleursDuSoir.pl > 0) return 'ardoise';
  if (ecosysteme.si === 3 && (Planete.estEnneige(contemplation.vc) || climatEn(contemplation.vc) === 'polaire'))
    return aubH(Math.floor(heureDuMonde / DAY)) % 2 ? 'givre' : 'nacre';
  const j = Math.floor(heureDuMonde / DAY + 0.5);
  let a = aubH(j);
  if (a === aubH(j - 1)) a = (a + 1 + (j % 4)) % AUBK.length;
  return AUBK[a];
}
