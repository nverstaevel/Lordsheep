/* ================= v183 : la ballade du monde =================
   Le même air, et chacun le porte à sa façon. Premier tour, il est nu : on doit toujours pouvoir le reconnaître. Au second, la saison et le lieu s'en mêlent.
   Au printemps il tourne sur lui-même comme une gigue, l'automne en oublie des notes, l'hiver n'en garde que les pas. En montagne, la vallée répond.
   Et quand il est fini, il se tait pour de vrai. */
class BalladeDuMonde {
  on = 1;
  r = -1;
  p = 0;
  n = 0;

  air(X, A, bar, si) {
    if (!this.on || A.hi || Math.floor(bar / 16) % 3 !== 1) return X;
    const k = bar % 16,
      fin = k % 4 === 3;
    if (si === 0)
      return X.flatMap(([p, x, l]) =>
        l > 2 && !fin
          ? [
              [p, x, l - 2],
              [p + l - 2, vaHaut(x, A.m), 1],
              [p + l - 1, x, 1]
            ]
          : [[p, x, l]]
      );
    if (si === 2) {
      const Y = [];
      for (const [p, x, l] of X)
        if (l === 1 && Y.length && !fin && Y[Y.length - 1][0] + Y[Y.length - 1][2] === p) Y[Y.length - 1][2] += 1;
        else Y.push([p, x, l]);
      return Y;
    }
    if (si === 3) {
      const Y = X.filter(([p, , l]) => p % 6 === 0 || l > 3 || fin);
      return Y.map(([p, x], i) => [p, x, (Y[i + 1] ? Y[i + 1][0] : 12) - p]);
    }
    return A.mg !== 'harpe'
      ? X.flatMap(([p, x, l]) => (l > 5 ? [[p, x, 3], [p + 3, x, 3], ...(l > 6 ? [[p + 6, x, l - 6]] : [])] : [[p, x, l]]))
      : X;
  }

  repondre(A, X, s, bar, t, B, F) {
    const e = vaEcho[musique.cur];
    if (!this.on || !e || !F[2] || (bar % 4 !== 1 && bar % 4 !== 3)) return;
    for (const [p, x, l] of X)
      if (p + 3 === s && l > 2)
        musique.nombre(
          A.m === 'min' ? 'cor' : 'whistle',
          B + x + (B < 67 ? 12 : 0) - 12,
          t,
          0.026 * e * F[2],
          Math.min(2, l * A.s * 0.7),
          0.6
        );
  }

  /* le vrai silence : quand l'air a été dit, on écoute la planète. Plus long la nuit et l'hiver */
  dessinerSilence(now) {
    if (
      !this.on ||
      musique.ch !== 'auto' ||
      chargement.on ||
      guideDiscret.on ||
      anneeEntiere.on ||
      musique.st < 48 * 12 ||
      musique.st % (48 * 12) !== 0 ||
      this.r === musique.st
    )
      return 0;
    this.r = musique.st;
    const C = contemplation.C || {},
      d = rnd(16, 30) + (C.nuit ? 12 : 0) + (ecosysteme.si === 3 ? 8 : 0);
    this.p = d;
    this.n++;
    sortieAudio.czNext = Math.max(sortieAudio.czNext, now) + d;
    return d;
  }
}
const balladeDuMonde = new BalladeDuMonde();
const vaHaut = (x, m) => {
  const G = m === 'min' ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9];
  for (let y = x + 1; y < x + 6; y++) if (G.includes(((y % 12) + 12) % 12)) return y;
  return x + 2;
};

/* la vallée répond : la fin de la phrase revient de l'autre côté, plus sourde */
const vaEcho = { mont: 1, toundra: 0.8, glace: 0.7, aurore: 0.7 };
