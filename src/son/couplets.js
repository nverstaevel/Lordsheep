/* ================= v371 : les couplets de la ballade =================
   Une ballade raconte, elle ne se répète pas. Après le premier couplet, que tout le monde connaît, un autre part de plus haut, un troisième regarde en arrière ; le pont aussi a deux visages.
   Les accords ne bougent pas, le refrain revient toujours chez lui. Et entre les phrases, le chanteur reprend son souffle. */
const CPL = (() => {
  const L = [
      [10, -5, 1],
      [11, -3, 1]
    ],
    /* deuxième couplet : il commence là où le premier était monté */
    haut = [
      [
        [0, 7, 3],
        [3, 4, 1],
        [4, 7, 2],
        [6, 9, 4],
        [10, 7, 2]
      ],
      [[0, 4, 3], [3, 7, 1], [4, 9, 2], [6, 7, 4], ...L]
    ],
    /* troisième : il descend d'abord, comme on se retourne sur le chemin */
    bas = [
      [
        [0, 0, 4],
        [4, -3, 2],
        [6, -5, 4],
        [10, -3, 2]
      ],
      [
        [0, 0, 3],
        [3, 2, 1],
        [4, 4, 2],
        [6, 2, 2],
        [8, 0, 2],
        [10, -3, 2]
      ]
    ],
    /* l'autre pont : il ne s'envole pas, il se balance */
    pont = [
      [
        [0, 9, 3],
        [3, 12, 1],
        [4, 9, 2],
        [6, 7, 3],
        [9, 9, 1],
        [10, 12, 2]
      ],
      [
        [0, 14, 3],
        [3, 12, 1],
        [4, 9, 2],
        [6, 12, 4],
        [10, 9, 2]
      ],
      [
        [0, 12, 3],
        [3, 9, 1],
        [4, 7, 2],
        [6, 9, 2],
        [8, 7, 2],
        [10, 4, 2]
      ],
      [[0, 7, 4], [4, 4, 2], [6, 2, 4], ...L]
    ],
    /* le couplet garde ses mesures 3 et 4 : c'est par elles qu'on le reconnaît */
    maj = (a, p) => THM.maj.map((X, i) => (i < 2 ? a[i] : i > 3 && i < 6 ? a[i - 4] : p && i > 7 && i < 12 ? p[i - 8] : X)),
    min = M => M.map(X => X.map(([p, x, l]) => [p, THP[x] ?? x, l])),
    C = [THM.maj, maj(haut, null), maj(bas, pont)];
  return C.map(M => ({ maj: M, min: min(M) }));
})();
class Couplets {
  st = { deux: 0, trois: 0, souffles: 0 };
  s = -1;

  /* la strophe en cours : un tour de quarante-huit mesures par couplet */
  static strophe(bar) {
    return Math.floor(bar / 48) % CPL.length;
  }

  /* l'air d'une mesure. Le premier tour d'une strophe dit le couplet nouveau, la reprise ornée revient au premier */
  air(A, bar) {
    if (A.air) return THM2[A.m][bar % 16];
    const n = bar % 48 < 16 ? Couplets.strophe(bar) : 0;
    if (n && bar % 48 === 0 && this.s !== bar) {
      this.s = bar;
      this.st[n === 1 ? 'deux' : 'trois']++;
    }
    return CPL[n][A.m][bar % 16];
  }

  /* le souffle : rien au milieu d'une phrase, un peu avant le pont, davantage avant de reprendre l'air */
  souffler(st) {
    if (musique.ch !== 'auto' || this.dernier === st || st % 48 !== 0) return 0;
    this.dernier = st;
    const k = (st / 12) % 16;
    this.st.souffles++;
    return (k === 0 ? 0.62 : k === 8 ? 0.34 : 0.14) * (1 + 0.5 * musiqueDuRegard.do) * (1 - 0.6 * musiqueDuRegard.vi);
  }
}
const couplets = new Couplets();
